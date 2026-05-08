import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Gift, MessageSquare, Search, Star, LogOut } from "lucide-react";
import { useAuth } from "../lib/AuthContext";
import { auth } from "../lib/firebase";
import { signOut } from "firebase/auth";

export default function Landing() {
  const { profile } = useAuth();

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="min-h-screen bg-magic-bg selection:bg-pink-dark selection:text-text-primary">
      {/* Navbar */}
      <nav className="glass-panel sticky top-6 z-50 py-4 px-6 mx-6 rounded-[32px]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 logo-gradient rounded-xl flex items-center justify-center shadow-lg">
               <Star className="text-white fill-current" size={20} />
             </div>
             <span className="font-extrabold text-xl text-text-primary tracking-tight">FindMyStuff</span>
          </div>
          <div className="flex items-center gap-4">
            {profile ? (
              <>
                <Link 
                  to="/app"
                  className="px-6 py-2.5 bg-magic-accent text-white rounded-2xl font-bold shadow-sm hover:shadow-md transition-all active:scale-95 text-sm"
                >
                  Dashboard
                </Link>
                <button 
                  onClick={handleLogout}
                  className="p-2.5 text-text-secondary/40 hover:text-red-500 transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </>
            ) : (
              <Link 
                to="/login"
                className="flex items-center gap-2 px-6 py-2.5 bg-white border border-pink-soft text-text-primary rounded-2xl font-bold shadow-sm hover:shadow-md transition-all active:scale-95"
              >
                Masuk <ArrowRight size={18} />
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-32 px-6 overflow-hidden relative">
        <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-pink-dark/10 rounded-full blur-[120px] -z-10" />
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-pink-soft/50 rounded-full text-text-primary text-xs font-bold mb-8 border border-white/50"
          >
            <span className="w-1.5 h-1.5 bg-magic-accent rounded-full animate-pulse" />
            Kejujuran Dimulai dari Sini
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl lg:text-7xl font-extrabold text-text-primary mb-8 leading-[1.1] tracking-tight"
          >
            Temukan Barangmu, <br/>
            <span className="text-magic-accent">Tebarkan Kebaikan.</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-text-secondary opacity-60 mb-12 max-w-2xl mx-auto leading-relaxed"
          >
            Sistem informasi sarana prasarana SMKN 46 Jakarta untuk mengelola laporan barang hilang dan temuan secara jujur dan transparan.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link 
              to={profile ? "/app/report-found" : "/login"}
              className="w-full sm:w-auto px-10 py-5 bg-magic-accent text-white font-bold rounded-[32px] shadow-[0_12px_24px_rgba(244,114,182,0.2)] hover:shadow-[0_16px_32px_rgba(244,114,182,0.3)] hover:scale-105 transition-all text-lg"
            >
              Laporkan Barang
            </Link>
            <Link 
              to={profile ? "/app/gallery" : "/login"}
              className="w-full sm:w-auto px-10 py-5 bg-white text-text-primary font-bold rounded-[32px] border border-pink-soft shadow-sm hover:bg-pink-soft/20 transition-all text-lg"
            >
              Cari Barang Hilang
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-extrabold text-text-primary mb-16">Bagaimana Ini Bekerja?</h2>
          <div className="grid md:grid-cols-3 gap-8 text-left">
            {[
              { icon: Search, title: "Pencarian Cerdas", desc: "Temukan barangmu berdasarkan kategori dan lokasi penemuan di galeri sekolah." },
              { icon: MessageSquare, title: "Klaim Aman", desc: "Proses verifikasi yang menjamin barang sampai ke pemilik aslinya." },
              { icon: Gift, title: "Gift & Reward", desc: "Dapatkan point dan reward sebagai apresiasi atas kejujuranmu." }
            ].map((f, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -10 }}
                className="p-10 bg-white rounded-[40px] border border-pink-soft/50 shadow-sm hover:shadow-xl transition-all"
              >
                <div className="w-14 h-14 bg-pink-soft rounded-2xl flex items-center justify-center text-magic-accent mb-6 shadow-sm">
                  <f.icon size={26} />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-4">{f.title}</h3>
                <p className="text-text-secondary opacity-60 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 text-center">
        <div className="w-2 h-2 bg-pink-dark rounded-full mx-auto mb-8 animate-pulse" />
        <p className="text-xs font-bold text-text-secondary/40 uppercase tracking-[0.3em] mb-2">
          FindMyStuff SMKN 46 Jakarta
        </p>
        <p className="text-[10px] text-text-secondary/30 font-medium italic">
          Membangun Budaya Kejujuran Sejak Dini
        </p>
      </footer>
    </div>
  );
}
