import { useState, useEffect, useCallback } from 'react'
import { BookOpen, MessageSquare, FileText, LogOut, ChevronLeft, ChevronRight, Search, Settings } from 'lucide-react'
import Cookies from 'js-cookie'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import Bot from '../components/Bot'
import VoiceSettings, { DEFAULT_VOICE_SETTINGS } from '../components/bot/VoiceSettings'
import lightBg from '../assets/Gemini_Generated_Image_u7toufu7toufu7to.png'
import darkBg from '../assets/dark.png'
import { useTheme } from '../context/ThemeContext'
import ThemeToggle from '../components/ThemeToggle'

const API = import.meta.env.VITE_API_URL || 'http://localhost:1000'

const navItems = [
  { icon: MessageSquare, label: 'AI Chat',   id: 'chat'     },
  { icon: FileText,      label: 'My Books',  id: 'books'    },
  { icon: Settings,      label: 'Settings',  id: 'settings' },
]

const Dashboard = () => {
  const [collapsed, setCollapsed]       = useState(true)
  const [active, setActive]             = useState('chat')
  const [selectedChat, setSelectedChat] = useState(null)
  const [books, setBooks]               = useState([])
  const [booksLoading, setBooksLoading] = useState(false)
  const [search, setSearch]             = useState('')
  const [voiceSettings, setVoiceSettings] = useState(DEFAULT_VOICE_SETTINGS)
  const navigate                        = useNavigate()
  const { isDark }                      = useTheme()

  const fetchBooks = useCallback(async () => {
    setBooksLoading(true)
    try {
      const res = await axios.get(`${API}/chats`, { withCredentials: true })
      setBooks(res.data.chats || [])
    } catch {
      setBooks([])
    } finally {
      setBooksLoading(false)
    }
  }, [])

  useEffect(() => {
    if (active === 'books') fetchBooks()
  }, [active, fetchBooks])

  const handleLogout = () => {
    Cookies.remove('token')
    navigate('/')
  }

  const openBook = async (book) => {
    try {
      const res = await axios.get(`${API}/chats/${book._id}`, { withCredentials: true })
      setSelectedChat(res.data.chat)
      setActive('chat')
    } catch {}
  }

  const handleChatCreated = (newChat) => {
    setBooks((prev) => [newChat, ...prev])
  }

  const filteredBooks = books.filter((b) =>
    b.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div
      className="flex h-screen overflow-hidden relative"
      style={{
        backgroundImage: `url(${isDark ? darkBg : lightBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />

      <aside
        className={`relative z-10 flex flex-col bg-white/10 backdrop-blur-xl border-r border-white/15 transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-56'
        }`}
      >
        <div className={`flex items-center gap-2.5 px-4 py-5 border-b border-white/10 ${collapsed ? 'justify-center' : ''}`}>
          <BookOpen className="h-6 w-6 text-amber-300 shrink-0" />
          {!collapsed && (
            <span className="text-amber-300 font-extrabold text-base tracking-widest uppercase">
              BookLingo
            </span>
          )}
        </div>

        <nav className="flex-1 py-4 space-y-1 px-2">
          {navItems.map(({ icon: Icon, label, id }) => (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                active === id
                  ? 'bg-amber-500/20 border border-amber-400/30 text-amber-300'
                  : 'text-white/50 hover:text-white hover:bg-white/8'
              } ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? label : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{label}</span>}
            </button>
          ))}
        </nav>

        <div className="px-2 pb-4 flex flex-col gap-1">
          <div className={`flex items-center gap-3 px-3 py-2 ${collapsed ? 'justify-center' : ''}`}>
            <ThemeToggle />
            {!collapsed && (
              <span className="text-white/40 text-sm font-medium">
                {isDark ? 'Dark mode' : 'Light mode'}
              </span>
            )}
          </div>
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-red-300 hover:bg-red-400/10 transition-all duration-200 ${collapsed ? 'justify-center' : ''}`}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/15 border border-white/20 flex items-center justify-center hover:bg-amber-400/20 hover:border-amber-400/30 transition-all z-20"
        >
          {collapsed
            ? <ChevronRight className="w-3 h-3 text-white/60" />
            : <ChevronLeft  className="w-3 h-3 text-white/60" />
          }
        </button>
      </aside>

      <div className="relative z-10 flex flex-col flex-1 overflow-hidden">
        <header className="flex items-center gap-3 px-6 py-3.5 bg-white/8 backdrop-blur-md border-b border-white/10">
          <div>
            <h1 className="text-white font-bold text-base">
              {navItems.find(n => n.id === active)?.label ?? 'Dashboard'}
            </h1>
            <p className="text-white/35 text-xs">BookLingo · AI-powered reading assistant</p>
          </div>
        </header>

        <main className="flex-1 overflow-hidden p-4">
          {active === 'chat' && (
            <div className="h-full rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-[0_8px_40px_rgb(0,0,0,0.35)] overflow-hidden">
              <Bot initialChat={selectedChat} onChatCreated={handleChatCreated} voiceSettings={voiceSettings} />
            </div>
          )}

          {active === 'books' && (
            <div className="h-full rounded-2xl bg-black/40 backdrop-blur-xl border border-white/20 shadow-[0_8px_40px_rgb(0,0,0,0.35)] flex flex-col gap-4 p-5 overflow-hidden">

              <div className="flex items-center gap-2 bg-white/15 border border-white/25 rounded-xl px-3 py-2.5">
                <Search className="w-4 h-4 text-white/60 shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search books..."
                  className="flex-1 bg-transparent text-white placeholder-white/45 text-sm outline-none"
                />
              </div>

              <div className="flex-1 overflow-y-auto pr-1">
                {booksLoading ? (
                  <div className="flex items-center justify-center h-40 text-white/60 text-sm">
                    Loading books...
                  </div>
                ) : filteredBooks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40 gap-3 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center">
                      <BookOpen className="w-7 h-7 text-amber-300" />
                    </div>
                    <p className="text-white/60 text-sm">No books yet. Upload a PDF to get started.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredBooks.map((book) => (
                      <button
                        key={book._id}
                        onClick={() => openBook(book)}
                        className="group flex flex-col gap-3 p-4 rounded-2xl bg-white/15 hover:bg-amber-400/15 border border-white/25 hover:border-amber-400/50 text-left transition-all duration-200 shadow-md hover:shadow-amber-400/10"
                      >
                        <div className="w-11 h-11 rounded-xl bg-amber-400/25 border border-amber-400/40 group-hover:bg-amber-400/40 flex items-center justify-center transition-all">
                          <FileText className="w-5 h-5 text-amber-300" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-semibold leading-tight truncate">
                            {book.title}
                          </p>
                          <p className="text-white/55 text-xs mt-1">
                            {new Date(book.createdAt).toLocaleDateString(undefined, {
                              year: 'numeric', month: 'short', day: 'numeric',
                            })}
                          </p>
                        </div>
                        {book.summary && (
                          <p className="text-white/55 text-xs leading-relaxed line-clamp-2">
                            {book.summary}
                          </p>
                        )}
                        <span className="text-amber-300 text-xs font-medium group-hover:underline">
                          Open chat →
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          {active === 'settings' && (
            <VoiceSettings settings={voiceSettings} onChange={setVoiceSettings} />
          )}
        </main>
      </div>
    </div>
  )
}

export default Dashboard
