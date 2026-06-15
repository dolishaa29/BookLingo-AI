import React, { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useNavigate, Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import lightBg from "../assets/Gemini_Generated_Image_u7toufu7toufu7to.png";
import darkBg from "../assets/dark.png";
import {
  User, Mail, Lock, Phone, MapPin,
  Loader2, AlertCircle, BookOpen
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";

const Register = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    contact: "",
    address: ""
  });

  const sendData = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      setLoading(false);
      return;
    }

    const contactRegex = /^[6-9]\d{9}$/;
    if (!contactRegex.test(formData.contact)) {
      setError("Please enter a valid 10-digit mobile number");
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(
        import.meta.env.VITE_API_URL + "/register",
        {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          contact: Number(formData.contact),
          address: formData.address
        },
        { headers: { "Content-Type": "application/json" } }
      );

      if (res.status === 200) {
        navigate("/");
      } else {
        setError(res.data.message || "Registration failed");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async (credentialResponse) => {
    try {
      const res = await axios.post(
        import.meta.env.VITE_API_URL + "/googleLogin",
        { credential: credentialResponse.credential },
        { withCredentials: true }
      );
      if (res.data.success && res.data.token) {
        Cookies.set("token", res.data.token, { expires: 1 });
        navigate("/dashboard");
      }
    } catch (err) {
      setError("Google signup failed. Please try again.");
    }
  };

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
      <div className="relative z-10 w-full max-w-lg bg-white/20 backdrop-blur-xl border border-white/25 rounded-2xl shadow-[0_8px_40px_rgb(0,0,0,0.35)] p-8 sm:p-10">

        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <BookOpen className="h-6 w-6 text-amber-300" />
            <span className="text-amber-300 font-extrabold text-xl tracking-widest uppercase">BookLingo</span>
          </div>
          <p className="text-white/50 mt-1 text-sm">
           Join BookLingo Today!
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2.5 bg-red-500/20 border border-red-400/30 text-red-200 text-sm px-4 py-3 rounded-xl mb-6 animate-in fade-in slide-in-from-top-1">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <div className="flex justify-center mb-6">
          <GoogleLogin
            onSuccess={handleGoogleSignup}
            onError={() => setError("Google signup failed.")}
            width="100%"
            text="signup_with"
            shape="pill"
          />
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-white/20" />
          <span className="text-xs font-medium uppercase tracking-wider text-white/50 px-2">
            or
          </span>
          <div className="flex-1 h-px bg-white/20" />
        </div>

        <form onSubmit={sendData} className="space-y-4">

          <div className="relative">
            <User className="absolute left-3.5 top-3 h-4 w-4 text-amber-200/60" />
            <input
              type="text"
              placeholder="Full Name"
              value={formData.name}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/20 bg-white/10 text-white placeholder-white/35 focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400/40 outline-none transition-all text-sm"
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-3.5 top-3 h-4 w-4 text-amber-200/60" />
            <input
              type="email"
              placeholder="Email Address"
              value={formData.email}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/20 bg-white/10 text-white placeholder-white/35 focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400/40 outline-none transition-all text-sm"
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="relative">
              <Phone className="absolute left-3.5 top-3 h-4 w-4 text-white/50" />
              <input
                type="tel"
                placeholder="Mobile Number"
                value={formData.contact}
                maxLength={10}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/20 bg-white/10 text-white placeholder-white/35 focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400/40 outline-none transition-all text-sm"
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setFormData({ ...formData, contact: value });
                }}
                required
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-white/50" />
              <input
                type="text"
                placeholder="City/Address"
                value={formData.address}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/20 bg-white/10 text-white placeholder-white/35 focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400/40 outline-none transition-all text-sm"
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-white/50" />
              <input
                type="password"
                placeholder="Password"
                value={formData.password}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/20 bg-white/10 text-white placeholder-white/35 focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400/40 outline-none transition-all text-sm"
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-white/50" />
              <input
                type="password"
                placeholder="Confirm"
                value={formData.confirmPassword}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/20 bg-white/10 text-white placeholder-white/35 focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400/40 outline-none transition-all text-sm"
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-4 rounded-xl text-white font-semibold bg-amber-500/80 hover:bg-amber-400 active:scale-[0.98] transition-all duration-200 text-sm disabled:opacity-70 flex items-center justify-center gap-2 shadow-lg shadow-amber-900/40 border border-amber-300/30"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              "Sign Up"
            )}
          </button>
        </form>

        <p className="text-sm text-white/50 mt-6 text-center">
          Already have an account?{" "}
          <Link to="/" className="text-amber-300 font-semibold hover:text-amber-200 transition-colors hover:underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;