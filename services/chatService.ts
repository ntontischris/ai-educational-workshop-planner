import { supabase } from './supabase'
import type { Database } from './supabase'
import type { ChatMessage } from '../components/AdvisorChat'

type ChatSession = Database['public']['Tables']['chat_sessions']['Row']
type ChatSessionInsert = Database['public']['Tables']['chat_sessions']['Insert']
type ChatSessionUpdate = Database['public']['Tables']['chat_sessions']['Update']

type ChatMessageRow = Database['public']['Tables']['chat_messages']['Row']
type ChatMessageInsert = Database['public']['Tables']['chat_messages']['Insert']

export interface ChatSessionWithMessageCount extends ChatSession {
  message_count?: number
  last_message_at?: string
}

export class ChatService {
  // Get all chat sessions for the current user
  static async getChatSessions(): Promise<ChatSessionWithMessageCount[]> {
    const { data: sessions, error } = await supabase
      .from('chat_sessions')
      .select(`
        *,
        chat_messages (
          created_at
        )
      `)
      .order('updated_at', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch chat sessions: ${error.message}`)
    }

    // Transform data to include message count and last message time
    return sessions.map(session => {
      const messages = session.chat_messages as { created_at: string }[]
      return {
        ...session,
        message_count: messages.length,
        last_message_at: messages.length > 0 
          ? messages[messages.length - 1].created_at 
          : session.created_at
      }
    })
  }

  // Create a new chat session
  static async createChatSession(title?: string): Promise<ChatSession> {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      throw new Error('User not authenticated')
    }

    const sessionData: ChatSessionInsert = {
      user_id: user.id,
      title: title || 'Νέα Συνομιλία'
    }

    const { data: session, error } = await supabase
      .from('chat_sessions')
      .insert(sessionData)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to create chat session: ${error.message}`)
    }

    return session
  }

  // Get messages for a specific chat session
  static async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    const { data: messages, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })

    if (error) {
      throw new Error(`Failed to fetch chat messages: ${error.message}`)
    }

    // Transform database messages to ChatMessage format
    return messages.map(msg => ({
      role: msg.role as 'user' | 'model',
      parts: msg.content as any[] // The JSONB content contains the parts array
    }))
  }

  // Save a message to the database
  static async saveChatMessage(
    sessionId: string, 
    role: 'user' | 'model', 
    parts: any[]
  ): Promise<ChatMessageRow> {
    const messageData: ChatMessageInsert = {
      session_id: sessionId,
      role,
      content: parts // Store the parts array as JSONB
    }

    const { data: message, error } = await supabase
      .from('chat_messages')
      .insert(messageData)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to save chat message: ${error.message}`)
    }

    // Update the session's updated_at timestamp
    await this.touchChatSession(sessionId)

    return message
  }

  // Update session's updated_at timestamp
  static async touchChatSession(sessionId: string): Promise<void> {
    const { error } = await supabase
      .from('chat_sessions')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', sessionId)

    if (error) {
      console.warn('Failed to update session timestamp:', error.message)
    }
  }

  // Update chat session title
  static async updateChatSessionTitle(sessionId: string, title: string): Promise<ChatSession> {
    const { data: session, error } = await supabase
      .from('chat_sessions')
      .update({ title })
      .eq('id', sessionId)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update chat session title: ${error.message}`)
    }

    return session
  }

  // Delete a chat session
  static async deleteChatSession(sessionId: string): Promise<void> {
    // Note: Messages will be deleted automatically due to CASCADE
    const { error } = await supabase
      .from('chat_sessions')
      .delete()
      .eq('id', sessionId)

    if (error) {
      throw new Error(`Failed to delete chat session: ${error.message}`)
    }
  }

  // Archive/unarchive a chat session
  static async archiveChatSession(sessionId: string, archived: boolean = true): Promise<ChatSession> {
    const { data: session, error } = await supabase
      .from('chat_sessions')
      .update({ is_archived: archived })
      .eq('id', sessionId)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to archive chat session: ${error.message}`)
    }

    return session
  }

  // Auto-generate title for a session based on first message
  static async autoGenerateTitle(sessionId: string): Promise<string> {
    try {
      // Get the first user message
      const { data: messages, error } = await supabase
        .from('chat_messages')
        .select('content')
        .eq('session_id', sessionId)
        .eq('role', 'user')
        .order('created_at', { ascending: true })
        .limit(1)

      if (error || !messages.length) {
        return 'Νέα Συνομιλία'
      }

      const firstMessage = messages[0]
      const content = firstMessage.content as any[]
      
      // Extract text from the first part
      let text = 'Νέα Συνομιλία'
      if (content.length > 0 && content[0].text) {
        text = content[0].text
      }

      // Generate a title (first 50 characters)
      const title = text.length > 50 ? text.substring(0, 50) + '...' : text

      // Update the session title
      await this.updateChatSessionTitle(sessionId, title)

      return title
    } catch (error) {
      console.error('Failed to auto-generate title:', error)
      return 'Νέα Συνομιλία'
    }
  }

  // Search chat messages
  static async searchChatMessages(query: string, limit: number = 50): Promise<{
    session: ChatSession
    message: ChatMessageRow
    snippet: string
  }[]> {
    // Note: This is a simple search. For production, consider using full-text search
    const { data: messages, error } = await supabase
      .from('chat_messages')
      .select(`
        *,
        chat_sessions (*)
      `)
      .textSearch('content', query)
      .limit(limit)

    if (error) {
      console.error('Search failed:', error)
      return []
    }

    return messages.map(msg => {
      const content = msg.content as any[]
      let snippet = 'No text content'
      
      if (content.length > 0 && content[0].text) {
        const text = content[0].text
        const index = text.toLowerCase().indexOf(query.toLowerCase())
        if (index !== -1) {
          const start = Math.max(0, index - 50)
          const end = Math.min(text.length, index + query.length + 50)
          snippet = text.substring(start, end)
          if (start > 0) snippet = '...' + snippet
          if (end < text.length) snippet = snippet + '...'
        } else {
          snippet = text.length > 100 ? text.substring(0, 100) + '...' : text
        }
      }

      return {
        session: msg.chat_sessions as ChatSession,
        message: msg,
        snippet
      }
    })
  }
}