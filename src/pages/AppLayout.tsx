import React, { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { auth } from "../lib/firebase";
import { signOut } from "firebase/auth";
import { 
  LayoutDashboard, 
  Search, 
  PlusCircle, 
  PackageSearch, 
  Gift, 
  LogOut, 
  ShieldCheck, 
  Users, 
  CheckSquare,
  Star,
  AlertCircle
} from "lucide-react";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";

export default function AppLayout() {
  const { profile, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navItems = [
    { name: "Dashboard", path: "/app", icon: LayoutDashboard },
    { name: "Lapor Temuan", path: "/app/report-found", icon: PlusCircle },
    { name: "Lapor Kehilangan", path: "/app/report-lost", icon: Search },
    { name: "Galeri Temuan", path: "/app/gallery", icon: PackageSearch },
    { name: "Tukar Poin", path: "/app/exchange", icon: Gift },
  ];

  const adminItems = [
    { name: "Admin Dashboard", path: "/app/admin", icon: ShieldCheck },
    { name: "Validasi Laporan", path: "/app/admin/validate", icon: CheckSquare },
    { name: "Claim Management", path: "/app/admin/claims", icon: Star },
    { name: "User Management", path: "/app/admin/users", icon: Users },
  ];

  return (
    <div className="flex h-screen magic-gradient overflow-hidden flex-col md:flex-row">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-[260px] glass-panel flex-col z-20 border-r border-pink-soft/30 py-8">
        <div className="px-8 flex items-center gap-3 font-bold text-2xl mb-10 translate-y-[-8px]">
          <div className="w-8 h-8 logo-gradient rounded-[10px] flex-shrink-0" />
          <span className="text-text-primary">FindMyStuff</span>
        </div>

        <nav className="flex-1 overflow-y-auto px-5 space-y-2">
          <div className="px-4 mb-3 text-[11px] font-bold text-text-secondary uppercase tracking-widest opacity-60">
            Menu Utama
          </div>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-[15px]",
                location.pathname === item.path 
                  ? "bg-white text-text-primary shadow-[0_4px_12px_rgba(167,139,250,0.15)]" 
                  : "text-text-secondary/70 hover:bg-white/40 hover:text-text-primary"
              )}
            >
              <item.icon size={18} className="opacity-70" />
              {item.name}
            </Link>
          ))}

          {isAdmin && (
            <div className="pt-6">
              <div className="px-4 mb-3 text-[11px] font-bold text-text-secondary uppercase tracking-widest opacity-60">
                Panel Admin
              </div>
              {adminItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-[15px]",
                    location.pathname === item.path 
                      ? "bg-white text-text-primary shadow-[0_4px_12px_rgba(167,139,250,0.15)]" 
                      : "text-text-secondary/70 hover:bg-white/40 hover:text-text-primary"
                  )}
                >
                  <item.icon size={18} className="opacity-70" />
                  {item.name}
                </Link>
              ))}
            </div>
          )}
          
          <div className="pt-6 border-t border-pink-soft/20 mt-4">
            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all font-bold text-[15px] text-red-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
            >
              <LogOut size={18} />
              Keluar Sesi
            </button>
          </div>
        </nav>

        <div className="px-5 mt-auto">
          <div className="p-4 bg-pink-soft/40 backdrop-blur-sm rounded-2xl border border-white/40">
            <p className="text-[11px] text-text-secondary leading-relaxed">
              Butuh bantuan petugas?<br />
              <strong className="text-text-primary">Hubungi Lab IT</strong>
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-xl border-t border-pink-soft/20 z-50 px-6 flex items-center justify-around pb-2 shadow-[0_-8px_30px_rgba(0,0,0,0.05)]">
        {navItems.slice(0, 4).map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center gap-1 p-2 transition-all",
              location.pathname === item.path ? "text-magic-accent scale-110" : "text-text-secondary opacity-40 hover:opacity-100"
            )}
          >
            <item.icon size={22} />
            <span className="text-[10px] font-bold uppercase tracking-tight">{item.name.split(' ')[0]}</span>
          </Link>
        ))}
      </nav>

      {/* Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden pb-20 md:pb-0">
        {/* Top Header */}
        <header className="h-20 flex items-center justify-between px-6 md:px-10 z-10 sticky top-0 bg-magic-bg/80 backdrop-blur-sm">
          <div className="header-title flex items-center gap-3">
             <div className="md:hidden w-8 h-8 logo-gradient rounded-[8px]" />
             <h1 className="text-lg md:text-2xl font-bold text-gradient truncate max-w-[200px] md:max-w-none">
                Hello, {profile?.name.split(' ')[0]}! ✨
             </h1>
          </div>
          
          <div className="flex items-center gap-3 md:gap-5">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-text-primary leading-tight">{profile?.name}</p>
              <p className="text-[11px] text-text-secondary font-medium">{isAdmin ? 'Petugas Sarpras' : 'Siswa SMKN 46 Jakarta'}</p>
            </div>
            <button 
              onClick={() => setShowLogoutConfirm(true)}
              className="p-2 md:px-[18px] md:py-2 bg-white border border-pink-soft text-red-500 rounded-[14px] md:rounded-[20px] text-xs md:text-sm font-semibold hover:bg-red-50 transition-all cursor-pointer shadow-sm"
            >
              <span className="hidden md:inline">Logout</span>
              <LogOut size={16} className="md:hidden" />
            </button>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto px-6 md:px-10 pb-10 relative">
          <Outlet />
        </div>
      </main>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutConfirm(false)}
              className="absolute inset-0 bg-pink-medium/20 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-white/40 backdrop-blur-[40px] rounded-[48px] p-10 border border-white shadow-[0_32px_64px_rgba(236,72,153,0.1)] text-center overflow-hidden"
            >
              {/* Internal Glow */}
              <div className="absolute top-[-20%] left-[-20%] w-[150px] h-[150px] bg-pink-dark/20 rounded-full blur-[40px] pointer-events-none" />
              
              <div className="w-20 h-20 bg-white/80 rounded-[28px] flex items-center justify-center text-red-400 mx-auto mb-8 shadow-sm border border-white">
                <LogOut size={32} />
              </div>
              
              <h3 className="text-[24px] font-extrabold text-text-primary mb-3 tracking-tight">Sudah Selesai?</h3>
              <p className="text-text-secondary opacity-50 text-[15px] mb-10 leading-relaxed max-w-[240px] mx-auto">
                Terima kasih atas kejujuranmu hari ini. Sampai jumpa lagi!
              </p>
              
              <div className="flex flex-col gap-4 relative z-10">
                <button
                  onClick={handleLogout}
                  className="w-full py-5 bg-red-500/90 text-white font-bold rounded-[24px] shadow-[0_12px_24px_rgba(239,68,68,0.2)] hover:bg-red-500 hover:scale-[1.02] transition-all active:scale-[0.98]"
                >
                  Ya, Logout Sekarang
                </button>
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="w-full py-5 bg-white/60 text-text-secondary font-bold rounded-[24px] border border-white hover:bg-white/80 transition-all active:scale-[0.98]"
                >
                  Nanti Saja
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
