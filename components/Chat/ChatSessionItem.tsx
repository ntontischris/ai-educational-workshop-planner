import React, { useState, useRef, useEffect } from 'react'
import type { ChatSessionWithMessageCount } from '../../services/chatService'

interface ChatSessionItemProps {
  session: ChatSessionWithMessageCount
  isActive: boolean
  onSelect: () => void
  onDelete: () => void
  onRename: (newTitle: string) => void
  onArchive: (archived: boolean) => void
}

export default function ChatSessionItem({ 
  session, 
  isActive, 
  onSelect, 
  onDelete, 
  onRename, 
  onArchive 
}: ChatSessionItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(session.title)
  const [showMenu, setShowMenu] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString('el-GR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    } else if (diffInHours < 24 * 7) {
      return date.toLocaleDateString('el-GR', { 
        weekday: 'short',
        hour: '2-digit', 
        minute: '2-digit' 
      })
    } else {
      return date.toLocaleDateString('el-GR', { 
        day: '2-digit',
        month: '2-digit',
        year: '2-digit'
      })
    }
  }

  // Handle edit mode
  const handleEditStart = () => {
    setIsEditing(true)
    setEditTitle(session.title)
    setShowMenu(false)
  }

  const handleEditSave = () => {
    if (editTitle.trim() && editTitle !== session.title) {
      onRename(editTitle.trim())
    }
    setIsEditing(false)
  }

  const handleEditCancel = () => {
    setEditTitle(session.title)
    setIsEditing(false)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEditSave()
    } else if (e.key === 'Escape') {
      handleEditCancel()
    }
  }

  // Focus input when editing starts
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false)
      }
    }

    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showMenu])

  return (
    <div className={`group relative p-3 rounded-lg border transition-all duration-200 cursor-pointer ${
      isActive
        ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-purple-500/30'
        : session.is_archived
        ? 'bg-white/5 border-white/5 hover:bg-white/10 opacity-60'
        : 'bg-white/5 border-white/5 hover:bg-white/10'
    }`}>
      <div onClick={onSelect} className="flex-1">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleEditSave}
            onKeyDown={handleKeyPress}
            className="w-full bg-transparent border-none outline-none text-white text-sm font-medium"
            maxLength={100}
          />
        ) : (
          <h3 className={`text-sm font-medium mb-1 line-clamp-2 ${
            isActive ? 'text-white' : 'text-gray-200'
          }`}>
            {session.is_archived && '📁 '}
            {session.title}
          </h3>
        )}

        <div className="flex items-center justify-between text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
            </svg>
            {session.message_count || 0}
          </span>
          <span>{formatDate(session.last_message_at || session.created_at)}</span>
        </div>
      </div>

      {/* Menu Button */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation()
            setShowMenu(!showMenu)
          }}
          className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
          </svg>
        </button>

        {/* Dropdown Menu */}
        {showMenu && (
          <div
            ref={menuRef}
            className="absolute top-8 right-0 bg-slate-800 border border-white/10 rounded-lg shadow-lg py-1 z-10 min-w-36"
          >
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleEditStart()
              }}
              className="w-full px-3 py-2 text-left text-sm text-gray-200 hover:bg-white/10 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
              </svg>
              Μετονομασία
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation()
                onArchive(!session.is_archived)
                setShowMenu(false)
              }}
              className="w-full px-3 py-2 text-left text-sm text-gray-200 hover:bg-white/10 flex items-center gap-2"
            >
              {session.is_archived ? (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"></path>
                  </svg>
                  Επαναφορά
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8l6 6m0-6l-6 6m2-6h8a2 2 0 012 2v6a2 2 0 01-2 2H9a2 2 0 01-2-2V8a2 2 0 012-2z"></path>
                  </svg>
                  Αρχειοθέτηση
                </>
              )}
            </button>

            <div className="border-t border-white/10 my-1"></div>

            <button
              onClick={(e) => {
                e.stopPropagation()
                if (confirm('Είστε σίγουροι ότι θέλετε να διαγράψετε αυτή τη συνομιλία;')) {
                  onDelete()
                }
                setShowMenu(false)
              }}
              className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
              </svg>
              Διαγραφή
            </button>
          </div>
        )}
      </div>
    </div>
  )
}