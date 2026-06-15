import React, { useState } from "react"
import axios from "axios"
import Cookies from "js-cookie"
import { useNavigate, Link } from "react-router-dom"
import { GoogleLogin } from "@react-oauth/google"
import { Mail, Lock, Loader2, AlertCircle, BookOpen } from "lucide-react"
import lightBg from "../assets/Gemini_Generated_Image_u7toufu7toufu7to.png"
import darkBg from "../assets/dark.png"
import { useTheme } from "../context/ThemeContext"
import ThemeToggle from "../components/ThemeToggle"

const Login = () => {
  const navigate = useNavigate()
  const { isDark } = useTheme()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  })

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const response = await axios.post(
        import.meta.env.VITE_API_URL + "/login",
        formData,
        { headers: { "Content-Type": "application/json" } }
      )

      if (response.status === 200 && response.data.token) {
        Cookies.set("token", response.data.token, { expires: 1 })
        navigate("/dashboard")
      } else {
        setError(response.data.message || "Invalid Credentials")
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login Failed! Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async (credentialResponse) => {
    try {
      const res = await axios.post(
        import.meta.env.VITE_API_URL + "/googleLogin",
        { credential: credentialResponse.credential }
      )

      if (res.data.success && res.data.token) {
        Cookies.set("token", res.data.token, { expires: 1 })
        navigate("/dashboard")
      }
    } catch (err) {
      setError("Google login failed. Please try again.")
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 antialiased relative"
      style={{
        backgroundImage: `url(${isDark ? darkBg : lightBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full max-w-md bg-white/15 backdrop-blur-xl border border-white/25 rounded-2xl shadow-[0_8px_40px_rgb(0,0,0,0.35)] p-8 sm:p-10 transition-all">

        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <BookOpen className="h-6 w-6 text-amber-300" />
            <span className="text-amber-300 font-extrabold text-xl tracking-widest uppercase">BookLingo</span>
          </div>
          <p className="text-white/50 mt-1 text-sm">
            Please enter your details to sign in
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2.5 bg-red-500/20 border border-red-400/30 text-red-200 text-sm px-4 py-3 rounded-xl mb-6 animate-in fade-in slide-in-from-top-1 duration-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <div className="flex justify-center mb-6">
          <GoogleLogin
            onSuccess={handleGoogleLogin}
            onError={() => setError("Google login failed.")}
            width="100%"
            text="continue_with"
            shape="pill"
          />
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-white/20" />
          <span className="text-xs font-medium uppercase tracking-wider text-white/50 px-2">
            or continue with
          </span>
          <div className="flex-1 h-px bg-white/20" />
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3.5 top-3 h-4 w-4 text-amber-200/60" />
            <input
              type="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/20 bg-white/10 text-white placeholder-white/35 focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400/40 outline-none transition-all text-sm"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3.5 top-3 h-4 w-4 text-white/50" />
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/20 bg-white/10 text-white placeholder-white/35 focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400/40 outline-none transition-all text-sm"
              required
            />
          </div>

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-xs font-medium text-amber-300 hover:text-amber-200 transition-colors">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl text-white font-semibold bg-amber-500/80 hover:bg-amber-400 active:scale-[0.98] transition-all duration-200 text-sm disabled:opacity-70 flex items-center justify-center gap-2 shadow-lg shadow-amber-900/40 border border-amber-300/30"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <p className="text-sm text-white/50 mt-6 text-center">
          Don't have an account?{" "}
          <Link to="/register" className="text-amber-300 font-semibold hover:text-amber-200 transition-colors hover:underline underline-offset-4">
            Sign up
          </Link>
        </p>

      </div>
    </div>
  )
}

export default Login