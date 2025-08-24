import React, { useState, useEffect, useRef, FormEvent, ChangeEvent } from 'react';
import { generateChatResponseStream } from '../services/geminiService';
import { ChatService } from '../services/chatService';
import { AuthService, type AuthUser } from '../services/authService';
import type { ChatMessage, Part, TextPart, InlineDataPart } from '../types';
import { IconSparkles, IconSend, IconPhoto } from './Icons';
import ChatHistory from './Chat/ChatHistory';

const fileToGenerativePart = async (file: File): Promise<InlineDataPart> => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: {
      mimeType: file.type,
      data: await base64EncodedDataPromise,
    },
  };
};

const MessageContent: React.FC<{ parts: Part[] }> = ({ parts }) => {
    const renderWithMarkdown = (content: string) => {
        // 1. Escape HTML to prevent injection of malicious or malformed tags.
        let html = content.replace(/</g, "&lt;").replace(/>/g, "&gt;");

        // 2. Now, safely convert markdown to HTML
        html = html
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');

        html = html.split('\n').map(line => {
            if (line.trim().startsWith('* ')) { return `<li>${line.trim().substring(2)}</li>`; }
            if (line.trim().startsWith('- ')) { return `<li>${line.trim().substring(2)}</li>`; }
            return line;
        }).join('\n');
        
        html = html.replace(/((<li>(.*?)<\/li>\n*)+)/g, '<ul>$1</ul>');
        html = html.replace(/\n/g, '<br />');
        html = html.replace(/<br \/><ul>/g, '<ul>');
        html = html.replace(/<\/ul><br \/>/g, '</ul>');
        
        return { __html: html };
    };

    return (
        <div className="prose prose-invert prose-sm max-w-none prose-p:my-2 prose-ul:my-2">
            {parts.map((part, index) => {
                if ('text' in part) {
                    return <div key={index} dangerouslySetInnerHTML={renderWithMarkdown(part.text)} />;
                }
                if ('inlineData' in part) {
                    const { mimeType, data } = part.inlineData;
                    return <img key={index} src={`data:${mimeType};base64,${data}`} alt="Uploaded content" className="mt-2 rounded-lg max-w-xs border border-white/20" />;
                }
                return null;
            })}
        </div>
    );
};

interface AdvisorChatProps {
  user?: AuthUser;
}

const AdvisorChat: React.FC<AdvisorChatProps> = ({ user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Initialize with welcome message for new sessions
  const initializeNewChat = () => {
    setMessages([
      {
        role: 'model',
        parts: [{ text: 'Γεια σας! Είμαι ο προσωπικός σας εκπαιδευτικός σύμβουλος AI. Ρωτήστε με οτιδήποτε ή ανεβάστε μια εικόνα για να πάρετε ιδέες για το επόμενο εργαστήριό σας!' }],
      },
    ]);
    setCurrentSessionId(null);
  };

  // Initialize chat on first load
  useEffect(() => {
    initializeNewChat();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  // Load messages from a specific session
  const loadSession = async (sessionId: string) => {
    try {
      const sessionMessages = await ChatService.getChatMessages(sessionId);
      setMessages(sessionMessages);
      setCurrentSessionId(sessionId);
      setShowHistory(false);
    } catch (err) {
      console.error('Failed to load session:', err);
      setError('Αποτυχία φόρτωσης συνομιλίας');
    }
  };

  // Create new chat session
  const handleNewChat = () => {
    initializeNewChat();
    setShowHistory(false);
  };

  // Save message to database
  const saveMessageToDatabase = async (sessionId: string, role: 'user' | 'model', parts: Part[]) => {
    if (!user) return;
    
    try {
      await ChatService.saveChatMessage(sessionId, role, parts);
    } catch (err) {
      console.error('Failed to save message:', err);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !image) || isLoading) return;

    setIsLoading(true);
    setError(null);
    const currentUserInput = input;
    const currentUserImage = image;
    
    setInput('');
    setImage(null);
    setImagePreview(null);
    if(fileInputRef.current) fileInputRef.current.value = "";

    const userParts: Part[] = [];
    if (currentUserImage) {
      const imagePart = await fileToGenerativePart(currentUserImage);
      userParts.push(imagePart);
    }
    if (currentUserInput.trim()) {
      userParts.push({ text: currentUserInput });
    }

    const userMessage: ChatMessage = { role: 'user', parts: userParts };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);

    let sessionId = currentSessionId;

    try {
      // Create new session if needed (for authenticated users)
      if (user && !sessionId) {
        const newSession = await ChatService.createChatSession();
        sessionId = newSession.id;
        setCurrentSessionId(sessionId);
        
        // Save the welcome message to the new session
        if (messages.length > 0 && messages[0].role === 'model') {
          await saveMessageToDatabase(sessionId, 'model', messages[0].parts);
        }
      }

      // Save user message
      if (user && sessionId) {
        await saveMessageToDatabase(sessionId, 'user', userParts);
      }

      const result = await generateChatResponseStream(newMessages.slice(0, -1), userParts);
      
      let currentModelMessage: ChatMessage = { role: 'model', parts: [{ text: '' }] };
      setMessages(prev => [...prev, currentModelMessage]);

      for await (const chunk of result) {
        const chunkText = chunk.text;
        let lastPart = currentModelMessage.parts[currentModelMessage.parts.length - 1];
        if (lastPart && 'text' in lastPart) {
           lastPart.text += chunkText;
        } else {
            currentModelMessage.parts.push({ text: chunkText });
        }

        setMessages(prev => {
            const updatedMessages = [...prev];
            updatedMessages[updatedMessages.length - 1] = {...currentModelMessage, parts: [...currentModelMessage.parts]};
            return updatedMessages;
        });
      }

      // Save model response
      if (user && sessionId) {
        await saveMessageToDatabase(sessionId, 'model', currentModelMessage.parts);
        
        // Auto-generate session title if this is the first user message
        if (newMessages.length === 2) { // Welcome message + first user message
          await ChatService.autoGenerateTitle(sessionId);
        }
      }

    } catch (err) {
      console.error(err);
      const errorMessage = 'Παρουσιάστηκε σφάλμα κατά την επικοινωνία με τον σύμβουλο. Παρακαλώ δοκιμάστε ξανά.';
      setError(errorMessage);
      setMessages(prev => [...prev, {role: 'model', parts: [{text: `Ζητώ συγγνώμη, αντιμετώπισα ένα πρόβλημα.`}]}]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full bg-slate-900/20">
      {/* Chat History Sidebar - only show for authenticated users */}
      {user && (
        <>
          {showHistory && (
            <ChatHistory
              currentSessionId={currentSessionId || undefined}
              onSelectSession={loadSession}
              onNewChat={handleNewChat}
              user={user}
            />
          )}
        </>
      )}

      {/* Main Chat Area */}
      <div className="flex flex-col flex-1 h-full">
        <div className="py-4 md:py-6 px-4 sm:px-6 lg:px-8 border-b border-white/20 no-print bg-slate-900/40 backdrop-blur-lg">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Συνομιλία με τον Σύμβουλο AI</h1>
              <p className="text-sm text-gray-300">Λάβετε ιδέες και έμπνευση για το επόμενο εργαστήριό σας.</p>
            </div>
            {user && (
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-2 px-3 py-2 bg-white/5 text-gray-300 rounded-lg hover:bg-white/10 hover:text-white transition-all border border-white/10"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                Ιστορικό
              </button>
            )}
          </div>
        </div>
      <div className="flex-1 overflow-y-auto space-y-4 py-4 px-4 sm:px-6 lg:px-8">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'model' && <span className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-gradient-to-br from-teal-400 to-blue-500 text-white mt-1 shadow-md"><IconSparkles className="h-5 w-5"/></span>}
            <div className={`max-w-lg lg:max-w-2xl px-4 py-3 rounded-2xl shadow-lg ${msg.role === 'user' ? 'bg-gradient-to-br from-[#ff7e5f] to-[#e6684a] text-white rounded-br-none' : 'bg-slate-800/80 text-gray-200 rounded-bl-none border border-white/20'}`}>
               <MessageContent parts={msg.parts} />
            </div>
          </div>
        ))}
         {isLoading && (
            <div className="flex items-end gap-3 justify-start">
                 <span className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-gradient-to-br from-teal-400 to-blue-500 text-white shadow-md"><IconSparkles className="h-5 w-5"/></span>
                <div className="px-4 py-3 rounded-2xl bg-slate-800/80 text-gray-200 rounded-bl-none border border-white/20 shadow-lg">
                    <div className="typing-indicator">
                        <span className="typing-dot"></span>
                        <span className="typing-dot"></span>
                        <span className="typing-dot"></span>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-auto py-4 px-4 sm:px-6 lg:px-8 border-t border-white/20 bg-slate-900/40 backdrop-blur-lg">
        {error && <p className="text-red-400 text-center text-sm mb-2">{error}</p>}
        {imagePreview && (
            <div className="mb-2 p-1 bg-white/10 rounded-lg relative w-24 border border-white/20">
                <img src={imagePreview} alt="Image preview" className="rounded w-full h-auto" />
                <button onClick={removeImage} className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs font-bold border-2 border-slate-900">&times;</button>
            </div>
        )}
        <form onSubmit={handleSubmit} className="flex items-end gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
            id="image-upload"
          />
          <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isLoading} className="p-3 bg-white/10 text-gray-300 rounded-full hover:bg-white/20 hover:text-white disabled:opacity-50 transition-colors flex-shrink-0">
             <IconPhoto className="w-6 h-6"/>
          </button>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Ρωτήστε κάτι..."
            className="flex-1 p-3 bg-white/5 border border-white/20 rounded-lg focus:ring-2 focus:ring-[#ff7e5f] focus:border-[#ff7e5f] resize-none overflow-y-hidden text-gray-200 placeholder-gray-400"
            rows={1}
            disabled={isLoading}
          />
          <button type="submit" disabled={isLoading || (!input.trim() && !image)} className="p-3 bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] text-white rounded-full hover:opacity-90 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed transition-all flex-shrink-0 transform hover:scale-110">
            <IconSend className="w-6 h-6"/>
          </button>
        </form>
        </div>
      </div>
    </div>
  );
};

// Add styles at the bottom
const globalStyles = `
        .typing-indicator {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 6px 4px;
        }
        .typing-dot {
          height: 8px;
          width: 8px;
          margin: 0 2px;
          background-color: #6ed5d0;
          border-radius: 50%;
          animation: typing-bounce 1.2s infinite ease-in-out;
        }
        .typing-dot:nth-child(2) {
          animation-delay: -1.0s;
        }
        .typing-dot:nth-child(3) {
          animation-delay: -0.8s;
        }
        @keyframes typing-bounce {
          0%, 80%, 100% {
            transform: scale(0);
          }
          40% {
            transform: scale(1.0);
          }
        }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = globalStyles;
  document.head.appendChild(styleElement);
}

export default AdvisorChat;