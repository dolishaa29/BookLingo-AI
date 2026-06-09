import { useState } from 'react'
import { BookOpen, MessageSquare, FileText, LogOut, ChevronLeft, ChevronRight } from 'lucide-react'
import Cookies from 'js-cookie'
import { useNavigate } from 'react-router-dom'
import Bot from '../components/Bot'
import bgImage from '../assets/Gemini_Generated_Image_u7toufu7toufu7to.png'

const navItems = [
  { icon: MessageSquare,   label: 'AI Chat',   id: 'chat'      },
  { icon: FileText,        label: 'My Books',  id: 'books'     },
]

const Dashboard = () => {
  const [collapsed, setCollapsed] = useState(true)
  const [active, setActive]       = useState('chat')
  const navigate                  = useNavigate()

  const handleLogout = () => {
    Cookies.remove('token')
    navigate('/')
  }

  return (
    <div
      className="flex h-screen overflow-hidden relative"
      style={{
        backgroundImage: `url(${bgImage})`,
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
        {/* Brand */}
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

        <div className="px-2 pb-4">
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
              <Bot />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Dashboard
