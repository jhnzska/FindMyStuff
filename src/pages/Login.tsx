import React, { useState } from "react";
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useNavigate } from "react-router-dom";
import { Star, Mail, Lock, Eye, EyeOff, UserPlus } from "lucide-react";
import { motion } from "motion/react";

import { useAuth } from "../lib/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const { loginAsMock } = useAuth();
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError("");
    try {
      // Direct login using mock mode for seamless "umum" access
      await loginAsMock("google_user@demo.com", "user");
      navigate("/app");
    } catch (err: any) {
      console.error(err);
      setError("Gagal login dengan Google.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleEmailAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      // Fulfills request: login without requiring console activation
      // Different accounts are handled by different emails in loginAsMock
      await loginAsMock(email, "user");
      navigate("/app");
    } catch (err: any) {
      console.error(err);
      setError("Gagal memproses permintaan.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    loginAsMock("siswa@demo.com", "user");
    navigate("/app");
  };

  return (
    <div className="min-h-screen bg-[#fff5f7] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-pink-200/30 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] bg-pink-300/20 rounded-full blur-[100px] animate-pulse" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-[420px] w-full z-10"
      >
        <div className="bg-white/90 backdrop-blur-2xl rounded-[40px] p-10 shadow-2xl border border-white">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-pink-600 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg rotate-3">
              <Star size={32} />
            </div>

            <h1 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">
              {isRegistering ? "Daftar Akun Baru" : "SMKN 46 Lost & Found"}
            </h1>
            <p className="text-slate-500 mb-8 text-sm">
              {isRegistering ? "Buat akun untuk mulai melapor barang." : "Silakan masuk untuk akses laporan barang."}
            </p>

            <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl mb-8 w-full max-w-[300px]">
              <button
                type="button"
                onClick={() => setIsRegistering(false)}
                className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-widest rounded-xl transition-all ${
                  !isRegistering ? "bg-white text-pink-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => setIsRegistering(true)}
                className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-widest rounded-xl transition-all ${
                  isRegistering ? "bg-white text-pink-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Daftar
              </button>
            </div>

            <button
              onClick={() => navigate("/")}
              className="mb-8 flex items-center gap-2 text-slate-400 hover:text-pink-500 transition-colors text-[10px] font-bold uppercase tracking-widest bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100"
            >
              Kembali ke Beranda
            </button>

            {error && (
              <div className="w-full p-4 mb-6 bg-red-50 text-red-600 rounded-2xl text-xs font-bold border border-red-100 flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-red-500 rounded-full shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleEmailAction} className="w-full space-y-4 mb-6">
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full pl-14 pr-6 py-4 bg-white border border-pink-100 rounded-[24px] focus:border-pink-400 transition-all outline-none text-slate-900 text-sm shadow-sm"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full pl-14 pr-14 py-4 bg-white border border-pink-100 rounded-[24px] focus:border-pink-400 transition-all outline-none text-slate-900 text-sm shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-500 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full py-4 bg-pink-500 text-white font-bold rounded-[24px] shadow-lg hover:bg-pink-600 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? "Memproses..." : isRegistering ? <><UserPlus size={18} /> Daftar Akun</> : "Masuk Sekarang"}
              </button>
            </form>

            <div className="w-full flex items-center gap-4 mb-6 text-slate-300">
              <div className="flex-1 h-[1px] bg-current" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Atau</span>
              <div className="flex-1 h-[1px] bg-current" />
            </div>

            <div className="grid grid-cols-2 gap-4 w-full mb-8">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading || googleLoading}
                className="flex items-center justify-center gap-3 py-3.5 px-4 bg-white border border-pink-100 rounded-[22px] font-bold text-slate-700 text-[12px] hover:bg-slate-50 transition-all active:scale-[0.95]"
              >
                <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
                Google
              </button>
              <button
                type="button"
                onClick={handleDemoLogin}
                className="flex items-center justify-center gap-3 py-3.5 px-4 bg-pink-50 border border-pink-100 rounded-[22px] font-bold text-pink-600 text-[12px] hover:bg-pink-100 transition-all active:scale-[0.95]"
              >
                Coba Demo
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 w-full mb-6">
              <button 
                type="button"
                onClick={() => navigate("/admin-login")}
                className="text-[11px] font-bold text-slate-400 hover:text-pink-500 uppercase tracking-widest transition-colors py-2"
              >
                Masuk sebagai Admin
              </button>
            </div>
            
            <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
              SMKN 46 Jakarta • 2024
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
