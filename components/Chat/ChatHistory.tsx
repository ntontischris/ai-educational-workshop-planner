import React, { useState, useEffect } from 'react'
import { ChatService, type ChatSessionWithMessageCount } from '../../services/chatService'
import ChatSessionItem from './ChatSessionItem'

interface ChatHistoryProps {
  currentSessionId?: string
  onSelectSession: (sessionId: string) => void
  onNewChat: () => void
  user: any // Will be properly typed with AuthUser
}

export default function ChatHistory({ currentSessionId, onSelectSession, onNewChat, user }: ChatHistoryProps) {
  const [sessions, setSessions] = useState<ChatSessionWithMessageCount[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  // Load chat sessions
  const loadSessions = async () => {
    if (!user) {
      setSessions([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const chatSessions = await ChatService.getChatSessions()
      setSessions(chatSessions)
      setError(null)
    } catch (err) {
      console.error('Failed to load chat sessions:', err)
      setError('Αποτυχία φόρτωσης ιστορικού συνομιλιών')
    } finally {
      setLoading(false)
    }
  }

  // Initial load and when user changes
  useEffect(() => {
    loadSessions()
  }, [user])

  // Filter sessions based on search query
  const filteredSessions = sessions.filter(session =>
    session.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleDeleteSession = async (sessionId: string) => {
    try {
      await ChatService.deleteChatSession(sessionId)
      setSessions(prev => prev.filter(s => s.id !== sessionId))
      
      // If the deleted session was currently active, trigger new chat
      if (sessionId === currentSessionId) {
        onNewChat()
      }
    } catch (err) {
      console.error('Failed to delete session:', err)
      setError('Αποτυχία διαγραφής συνομιλίας')
    }
  }

  const handleRenameSession = async (sessionId: string, newTitle: string) => {
    try {
      await ChatService.updateChatSessionTitle(sessionId, newTitle)
      setSessions(prev => prev.map(s => 
        s.id === sessionId ? { ...s, title: newTitle } : s
      ))
    } catch (err) {
      console.error('Failed to rename session:', err)
      setError('Αποτυχία μετονομασίας συνομιλίας')
    }
  }

  const handleArchiveSession = async (sessionId: string, archived: boolean) => {
    try {
      await ChatService.archiveChatSession(sessionId, archived)
      setSessions(prev => prev.map(s => 
        s.id === sessionId ? { ...s, is_archived: archived } : s
      ))
    } catch (err) {
      console.error('Failed to archive session:', err)
      setError('Αποτυχία αρχειοθέτησης συνομιλίας')
    }
  }

  if (!user) {
    return (
      <div className="w-80 bg-slate-900/40 backdrop-blur-lg border-r border-white/10 p-4 flex flex-col">
        <div className="text-center text-gray-400 py-8">
          <p className="text-sm">Συνδεθείτε για να δείτε το ιστορικό συνομιλιών σας</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-80 bg-slate-900/40 backdrop-blur-lg border-r border-white/10 p-4 flex flex-col">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-white">Ιστορικό Chat</h2>
          <button
            onClick={onNewChat}
            className="p-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 shadow-lg"
            title="Νέα Συνομιλία"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Αναζήτηση συνομιλιών..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 pl-9 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          />
          <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-300 text-sm">
          {error}
          <button 
            onClick={() => setError(null)}
            className="float-right text-red-400 hover:text-red-300"
          >
            ×
          </button>
        </div>
      )}

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin inline-block w-6 h-6 border-2 border-gray-300 border-t-purple-600 rounded-full"></div>
            <p className="text-gray-400 text-sm mt-2">Φόρτωση...</p>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            {searchQuery ? (
              <p className="text-sm">Δεν βρέθηκαν συνομιλίες με "{searchQuery}"</p>
            ) : (
              <div>
                <p className="text-sm mb-2">Δεν υπάρχουν συνομιλίες ακόμη</p>
                <button
                  onClick={onNewChat}
                  className="text-purple-400 hover:text-purple-300 text-sm underline"
                >
                  Ξεκινήστε τη πρώτη σας συνομιλία
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {/* Active sessions first */}
            {filteredSessions
              .filter(session => !session.is_archived)
              .map(session => (
                <ChatSessionItem
                  key={session.id}
                  session={session}
                  isActive={session.id === currentSessionId}
                  onSelect={() => onSelectSession(session.id)}
                  onDelete={() => handleDeleteSession(session.id)}
                  onRename={(newTitle) => handleRenameSession(session.id, newTitle)}
                  onArchive={(archived) => handleArchiveSession(session.id, archived)}
                />
              ))
            }

            {/* Archived sessions */}
            {filteredSessions.some(s => s.is_archived) && (
              <>
                <div className="flex items-center gap-2 py-2 mt-4">
                  <div className="flex-1 h-px bg-white/10"></div>
                  <span className="text-xs text-gray-400 px-2">Αρχειοθετημένες</span>
                  <div className="flex-1 h-px bg-white/10"></div>
                </div>
                {filteredSessions
                  .filter(session => session.is_archived)
                  .map(session => (
                    <ChatSessionItem
                      key={session.id}
                      session={session}
                      isActive={session.id === currentSessionId}
                      onSelect={() => onSelectSession(session.id)}
                      onDelete={() => handleDeleteSession(session.id)}
                      onRename={(newTitle) => handleRenameSession(session.id, newTitle)}
                      onArchive={(archived) => handleArchiveSession(session.id, archived)}
                    />
                  ))
                }
              </>
            )}
          </div>
        )}
      </div>

      {/* Stats */}
      {sessions.length > 0 && (
        <div className="pt-4 border-t border-white/10">
          <div className="text-xs text-gray-400 text-center">
            {sessions.filter(s => !s.is_archived).length} ενεργές • {' '}
            {sessions.filter(s => s.is_archived).length} αρχειοθετημένες
          </div>
        </div>
      )}
    </div>
  )
}