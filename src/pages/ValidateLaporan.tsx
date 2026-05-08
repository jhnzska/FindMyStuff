import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { motion, AnimatePresence } from "motion/react";
import { Check, X, Eye, PackageSearch, MapPin, Calendar, User, CheckSquare } from "lucide-react";
import { formatDate } from "../lib/utils";
import { useAuth } from "../lib/AuthContext";

export default function ValidateLaporan() {
  const { user, profile } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);

  const fetchPending = async () => {
    try {
      const q = query(collection(db, "reports"), where("status", "==", "pending"));
      const snap = await getDocs(q);
      setReports(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleAction = async (id: string, action: "validated" | "rejected") => {
    try {
      const uid = user?.uid || profile?.uid || "system";
      await updateDoc(doc(db, "reports", id), {
        status: action,
        validatorUid: uid,
        validatedAt: serverTimestamp()
      });
      setReports(reports.filter(r => r.id !== id));
      setSelectedReport(null);
      alert(`Laporan berhasil ${action === 'validated' ? 'disetujui' : 'ditolak'}.`);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Validasi Laporan</h1>
        <p className="text-gray-500">Tinjau laporan barang hilang/temuan sebelum dipublikasikan ke galeri.</p>
      </header>

      {loading ? (
        <div className="space-y-4">
           {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-3xl animate-pulse" />)}
        </div>
      ) : reports.length > 0 ? (
        <div className="grid gap-4">
          {reports.map((report) => (
            <motion.div
              layout
              key={report.id}
              className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50 flex items-center justify-between"
            >
              <div className="flex items-center gap-6">
                 <div className="h-20 w-20 bg-gray-50 rounded-2xl overflow-hidden flex-shrink-0">
                    {report.imageUrl ? (
                       <img src={report.imageUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                       <div className="h-full w-full flex items-center justify-center text-gray-300"><PackageSearch /></div>
                    )}
                 </div>
                 <div>
                    <div className="flex items-center gap-2 mb-1">
                       <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${report.type === 'found' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                          {report.type === 'found' ? 'TEMUAN' : 'HILANG'}
                       </span>
                       <h3 className="font-bold text-lg">{report.title}</h3>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                       <span className="flex items-center gap-1"><User size={14} /> {report.reporterName}</span>
                       <span className="flex items-center gap-1"><MapPin size={14} /> {report.location}</span>
                       <span className="flex items-center gap-1"><Calendar size={14} /> {formatDate(report.createdAt)}</span>
                    </div>
                 </div>
              </div>
              <div className="flex gap-2">
                 <button 
                  onClick={() => setSelectedReport(report)}
                  className="p-3 bg-gray-50 text-gray-400 hover:text-magic-accent rounded-2xl transition-all"
                 >
                    <Eye size={20} />
                 </button>
                 <button 
                  onClick={() => handleAction(report.id, "rejected")}
                  className="p-3 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white rounded-2xl transition-all"
                 >
                    <X size={20} />
                 </button>
                 <button 
                  onClick={() => handleAction(report.id, "validated")}
                  className="p-3 bg-green-50 text-green-500 hover:bg-green-500 hover:text-white rounded-2xl transition-all font-bold"
                 >
                    <Check size={20} />
                 </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-white rounded-4xl border border-dashed border-gray-200">
           <CheckSquare size={48} className="mx-auto text-gray-200 mb-4" />
           <p className="text-gray-400 font-bold">Semua laporan sudah divalidasi!</p>
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedReport(null)}
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-4xl p-8 max-w-2xl w-full relative z-10 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-start mb-6">
                 <h2 className="text-2xl font-bold">Tinjau Laporan</h2>
                 <button onClick={() => setSelectedReport(null)} className="p-2 hover:bg-gray-100 rounded-full transition-all"><X /></button>
              </div>

              <div className="space-y-6">
                 {selectedReport.imageUrl && (
                   <img src={selectedReport.imageUrl} className="w-full h-64 object-cover rounded-3xl" alt="" />
                 )}
                 
                 <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-2xl">
                       <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Pelapor</p>
                       <p className="font-bold">{selectedReport.reporterName}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-2xl">
                       <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Lokasi</p>
                       <p className="font-bold">{selectedReport.location}</p>
                    </div>
                 </div>

                 <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Deskripsi</p>
                    <p className="text-gray-700 leading-relaxed">{selectedReport.description}</p>
                 </div>

                 <div className="flex gap-3 pt-6 border-t border-gray-100">
                    <button 
                      onClick={() => handleAction(selectedReport.id, "rejected")}
                      className="flex-1 py-4 bg-red-50 text-red-500 font-bold rounded-2xl hover:bg-red-100 transition-all"
                    >
                      Tolak Laporan
                    </button>
                    <button 
                      onClick={() => handleAction(selectedReport.id, "validated")}
                      className="flex-2 py-4 bg-green-500 text-white font-bold rounded-2xl shadow-lg hover:scale-105 transition-all"
                    >
                      Validasi & Publikasikan
                    </button>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
