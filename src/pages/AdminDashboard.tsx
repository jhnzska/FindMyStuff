import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs, orderBy, limit } from "firebase/firestore";
import { db } from "../lib/firebase";
import { motion } from "motion/react";
import { 
  BarChart3, 
  CheckSquare, 
  Clock, 
  Users, 
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  Search
} from "lucide-react";
import { Link } from "react-router-dom";
import { formatDate } from "../lib/utils";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    pendingReports: 0,
    pendingClaims: 0,
    totalUsers: 0,
    totalReturned: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const pendingReportsQ = query(collection(db, "reports"), where("status", "==", "pending"));
        const pendingClaimsQ = query(collection(db, "claims"), where("status", "==", "pending"));
        const usersQ = collection(db, "users");
        const returnedQ = query(collection(db, "reports"), where("status", "==", "claimed"));

        const [pReports, pClaims, users, returned] = await Promise.all([
          getDocs(pendingReportsQ),
          getDocs(pendingClaimsQ),
          getDocs(usersQ),
          getDocs(returnedQ)
        ]);

        setStats({
          pendingReports: pReports.size,
          pendingClaims: pClaims.size,
          totalUsers: users.size,
          totalReturned: returned.size
        });
      } catch (error) {
        console.error("Admin stats fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Admin Central Panel</h1>
          <p className="text-gray-500">Monitor dan kelola seluruh aktivitas FindMyStuff sekolah.</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-gray-100">
           <div className="px-4 py-2 bg-gray-50 text-xs font-bold text-gray-500 uppercase rounded-xl">Status: Live</div>
        </div>
      </header>

      {/* Quick Actions for Admin */}
      <div className="bg-pink-50/50 p-6 rounded-3xl border border-pink-100 flex flex-wrap gap-4 items-center">
         <span className="text-sm font-bold text-pink-700 mr-2">Cepat Lapor:</span>
         <Link to="/app/report-found" className="px-4 py-2 bg-white border border-pink-200 text-pink-600 rounded-xl text-sm font-bold hover:bg-pink-100 transition-all flex items-center gap-2 shadow-sm">
            <PlusCircle size={16} /> Lapor Temuan
         </Link>
         <Link to="/app/report-lost" className="px-4 py-2 bg-white border border-pink-200 text-pink-600 rounded-xl text-sm font-bold hover:bg-pink-100 transition-all flex items-center gap-2 shadow-sm">
            <Search size={16} /> Lapor Kehilangan
         </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Validasi Tertunda", val: stats.pendingReports, icon: <CheckSquare />, color: "bg-orange-50 text-orange-600", link: "/app/admin/validate" },
          { label: "Klaim Menunggu", val: stats.pendingClaims, icon: <Clock />, color: "bg-blue-50 text-blue-600", link: "/app/admin/claims" },
          { label: "Total Pengguna", val: stats.totalUsers, icon: <Users />, color: "bg-purple-50 text-purple-600", link: "/app/admin/users" },
          { label: "Barang Kembali", val: stats.totalReturned, icon: <BarChart3 />, color: "bg-green-50 text-green-600", link: "#" }
        ].map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50 group hover:border-magic-accent transition-all cursor-default"
          >
            <div className="flex justify-between items-start mb-6">
              <div className={`${s.color} p-3 rounded-2xl`}>
                {s.icon}
              </div>
              <Link to={s.link} className="text-gray-400 hover:text-magic-accent">
                <ArrowUpRight size={20} />
              </Link>
            </div>
            <p className="text-gray-400 font-bold text-xs uppercase tracking-wider mb-1">{s.label}</p>
            <p className="text-4xl font-black">{s.val}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-4xl shadow-sm border border-gray-50 h-96 flex flex-col items-center justify-center text-center">
            <div className="bg-magic-lavender-light w-24 h-24 rounded-full flex items-center justify-center mb-6 text-magic-accent">
               <BarChart3 size={40} />
            </div>
            <h3 className="text-xl font-bold mb-2">Statistik Penggunaan</h3>
            <p className="text-gray-400 max-w-xs">Data analitik pertumbuhan laporan dan kejujuran siswa akan muncul di sini seiring penggunaan aplikasi.</p>
        </div>
        
        <div className="bg-white p-8 rounded-4xl shadow-sm border border-gray-50 flex flex-col justify-between">
            <div>
               <h3 className="text-xl font-bold mb-6">Tugas Segera</h3>
               <div className="space-y-4">
                  {stats.pendingReports > 0 && (
                    <Link to="/app/admin/validate" className="flex items-center justify-between p-4 bg-orange-50 rounded-2xl text-orange-700 font-medium hover:bg-orange-100 transition-all">
                       <span>⚠️ {stats.pendingReports} Laporan baru butuh validasi</span>
                       <ArrowRight size={18} />
                    </Link>
                  )}
                  {stats.pendingClaims > 0 && (
                    <Link to="/app/admin/claims" className="flex items-center justify-between p-4 bg-blue-50 rounded-2xl text-blue-700 font-medium hover:bg-blue-100 transition-all">
                       <span>💡 {stats.pendingClaims} Seseorang mengaku sebagai pemilik barang</span>
                       <ArrowRight size={18} />
                    </Link>
                  )}
                  {stats.pendingReports === 0 && stats.pendingClaims === 0 && (
                     <div className="p-4 bg-green-50 rounded-2xl text-green-700 font-medium text-center">
                        Semua tugas selesai! Kamu luar biasa ✨
                     </div>
                  )}
               </div>
            </div>
            
            <div className="mt-8 pt-8 border-top border-gray-50 text-gray-400 text-xs italic">
               FindMyStuff Monitoring System v1.0.0 | Connected to Firestore
            </div>
        </div>
      </div>
    </div>
  );
}

function ArrowRight({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
  );
}
