import React, { useEffect, useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { collection, query, where, getDocs, limit } from "firebase/firestore";
import { db } from "../lib/firebase";
import { motion } from "motion/react";
import { 
  Package, 
  Search, 
  CheckCircle, 
  Clock, 
  ArrowRight,
  PlusCircle,
  PackageSearch
} from "lucide-react";
import { Link } from "react-router-dom";
import { formatDate, cn } from "../lib/utils";

export default function Dashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    activeLost: 0,
    activeFound: 0,
    totalRewards: 0
  });
  const [recentReports, setRecentReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    const fetchData = async () => {
      try {
        const lostQuery = query(collection(db, "reports"), where("reporterUid", "==", profile.uid), where("type", "==", "lost"));
        const foundQuery = query(collection(db, "reports"), where("reporterUid", "==", profile.uid), where("type", "==", "found"));
        
        const [lostSnap, foundSnap] = await Promise.all([
          getDocs(lostQuery),
          getDocs(foundQuery)
        ]);

        setStats({
          activeLost: lostSnap.size,
          activeFound: foundSnap.size,
          totalRewards: 0 
        });

        const recentQuery = query(
          collection(db, "reports"), 
          where("reporterUid", "==", profile.uid),
          limit(5)
        );
        const recentSnap = await getDocs(recentQuery);
        setRecentReports(recentSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Dashboard data fetching error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profile]);

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8">
      {/* Main Content Area */}
      <section className="space-y-8">
        {/* Welcome & Quick Actions */}
        <div className="bg-white p-8 rounded-[32px] border border-pink-soft/20 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
          <div className="z-10 text-center md:text-left">
            <h2 className="text-2xl font-bold text-text-primary mb-2">Halo, {profile?.name.split(' ')[0]}! ✨</h2>
            <p className="text-text-secondary opacity-60 text-sm max-w-sm">
              Apa yang ingin kamu lakukan hari ini? Laporkan temuanmu atau cari barang yang hilang.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 z-10 w-full md:w-auto">
            <Link 
              to="/app/report-found"
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-magic-accent text-white rounded-2xl font-bold hover:scale-105 transition-all shadow-lg shadow-pink-soft/30 text-sm"
            >
              <PlusCircle size={18} />
              Lapor Temuan
            </Link>
            <Link 
              to="/app/report-lost"
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-white border border-pink-soft/30 text-text-primary rounded-2xl font-bold hover:bg-pink-soft/10 transition-all text-sm"
            >
              <Search size={18} />
              Lapor Kehilangan
            </Link>
            <Link 
              to="/app/gallery"
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-pink-50 border border-pink-100 text-magic-pink-dark rounded-2xl font-bold hover:bg-pink-100 transition-all text-sm"
            >
              <PackageSearch size={18} />
              Galeri Temuan
            </Link>
          </div>
          {/* Subtle background decoration */}
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-pink-soft/10 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-5">
          {[
            { label: "Laporan Aktif", val: stats.activeLost + stats.activeFound },
            { label: "Barang Kembali", val: stats.totalRewards },
            { label: "Peringkat", val: "#4" }
          ].map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-[24px] border border-pink-soft/20 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.03)]"
            >
              <div className="text-[13px] text-text-secondary uppercase tracking-[0.5px] mb-2 font-medium">
                {s.label}
              </div>
              <div className="text-[32px] font-bold text-text-primary">
                {String(s.val).padStart(2, '0')}
              </div>
            </motion.div>
          ))}
        </div>

        {/* My Reports Section */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-text-primary">Laporan Saya</h2>
            <Link to="/app/gallery" className="text-[12px] text-text-secondary hover:text-magic-accent transition-all">
              Lihat Semua →
            </Link>
          </div>

          <div className="space-y-4">
            {loading ? (
              [...Array(3)].map((_, i) => <div key={i} className="h-20 bg-white/50 rounded-2xl animate-pulse" />)
            ) : recentReports.length > 0 ? (
              recentReports.map((report) => (
                <div key={report.id} className="bg-white/80 backdrop-blur-sm rounded-[20px] p-4 flex gap-4 border border-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-20 h-20 bg-lavender-soft rounded-xl flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden">
                    {report.imageUrl ? (
                      <img src={report.imageUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span>{report.type === 'found' ? '🎁' : '🔍'}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <h4 className="text-[15px] font-bold text-text-primary mb-1 truncate">{report.title}</h4>
                    <p className="text-[13px] text-text-secondary mb-2">
                       {report.type === 'found' ? 'Ditemukan' : 'Hilang'} di {report.location} • {formatDate(report.createdAt)}
                    </p>
                    <div className="flex">
                       <span className={cn(
                          "text-[11px] px-[10px] py-1 rounded-[10px] font-bold uppercase",
                          report.status === 'validated' || report.status === 'claimed' 
                            ? "bg-[#DCFCE7] text-[#15803D]" 
                            : "bg-pink-soft text-[#BE185D]"
                       )}>
                          {report.status === 'pending' ? 'VALIDASI ADMIN' : report.status.toUpperCase()}
                       </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 bg-white/40 rounded-[30px] border border-dashed border-pink-soft">
                <p className="text-text-secondary/50 font-medium">Belum ada laporan aktif.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Sidebar Area */}
      <section className="space-y-8">
        {/* Honesty Widget */}
        <div className="widget-gradient text-white rounded-[32px] p-8 text-center relative overflow-hidden shadow-xl">
           <h3 className="text-lg font-semibold opacity-90">Honesty Points</h3>
           <div className="text-[48px] font-extrabold my-3 drop-shadow-sm">
             {profile?.honestyPoints.toLocaleString()}
           </div>
           <p className="text-[12px] opacity-90 leading-relaxed font-medium">
             Kamu adalah pahlawan kejujuran sekolah! Teruslah berbuat baik.
           </p>
           {/* Decorative shape */}
           <div className="absolute -top-5 -right-5 w-24 h-24 bg-white/10 rounded-full blur-xl" />
        </div>

        {/* Reward List Item Pattern */}
        <div className="space-y-5">
           <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-text-primary">Tukar Reward</h2>
           </div>
           
           <div className="space-y-3">
              {[
                { icon: "🥤", title: "Voucher Kantin", points: "500 Points" },
                { icon: "📚", title: "Buku Tulis Eksklusif", points: "800 Points" },
                { icon: "👕", title: "Kaos FindMyStuff", points: "1200 Points" }
              ].map((reward, i) => (
                <div key={i} className="bg-white p-3 pr-4 rounded-[16px] flex items-center gap-3 border border-pink-soft/10 cursor-pointer hover:shadow-md transition-all group">
                   <div className="w-10 h-10 bg-magic-bg rounded-[10px] flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                      {reward.icon}
                   </div>
                   <div className="flex-1">
                      <div className="text-[13px] font-bold text-text-primary leading-tight">{reward.title}</div>
                      <div className="text-[11px] text-text-secondary font-medium mt-1 opacity-70">{reward.points}</div>
                   </div>
                   <span className="text-text-secondary opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-sm">➔</span>
                </div>
              ))}
           </div>
        </div>
      </section>
    </div>
  );
}
