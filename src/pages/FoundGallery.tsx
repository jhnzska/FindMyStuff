import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../lib/AuthContext";
import { motion, AnimatePresence } from "motion/react";
import { PackageSearch, MapPin, Calendar, CheckCircle2, AlertCircle } from "lucide-react";
import { formatDate } from "../lib/utils";

export default function FoundGallery() {
  const { profile } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [claimNote, setClaimNote] = useState("");

  const fetchReports = async () => {
    try {
      const q = query(
        collection(db, "reports"),
        where("type", "==", "found"),
        where("status", "==", "validated")
      );
      const snap = await getDocs(q);
      setReports(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Gallery fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleClaim = async (reportId: string) => {
    if (!profile) return;
    try {
      await addDoc(collection(db, "claims"), {
        reportId,
        claimantUid: profile.uid,
        claimantName: profile.name,
        status: "pending",
        note: claimNote,
        createdAt: serverTimestamp(),
      });
      alert("Klaim berhasil diajukan! Admin akan segera memverifikasi.");
      setClaimingId(null);
      setClaimNote("");
    } catch (error) {
      console.error("Claim error:", error);
      alert("Gagal mengajukan klaim.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Galeri Temuan</h1>
          <p className="text-gray-500">Daftar barang yang ditemukan dan telah divalidasi oleh admin.</p>
        </div>
        <div className="bg-magic-lavender px-4 py-2 rounded-2xl flex items-center gap-2 text-magic-accent font-medium">
          <AlertCircle size={18} />
          Gunakan kejujuran saat melakukan klaim.
        </div>
      </header>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <div key={i} className="h-80 bg-gray-100 rounded-3xl animate-pulse" />)}
        </div>
      ) : reports.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((report) => (
            <motion.div
              layout
              key={report.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white/80 backdrop-blur-sm rounded-[24px] overflow-hidden shadow-sm border border-white group hover:shadow-xl transition-all"
            >
              <div className="h-32 bg-lavender-soft/30 relative overflow-hidden flex flex-col items-center justify-center text-text-secondary/30">
                <PackageSearch size={32} />
                <span className="text-[10px] italic mt-2">Foto tidak ditampilkan</span>
                <div className="absolute top-3 left-3 bg-white/60 backdrop-blur-md text-text-primary text-[10px] uppercase font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-sm border border-white/40">
                  <CheckCircle2 size={10} /> Validated
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <h3 className="font-bold text-[17px] text-text-primary line-clamp-1">{report.title}</h3>
                  <p className="text-[13px] text-text-secondary italic mt-1 opacity-50">Deskripsi dirahasiakan demi keamanan.</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-text-secondary font-medium">
                    <MapPin size={13} className="text-magic-accent" />
                    <span>{report.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-text-secondary font-medium">
                    <Calendar size={13} className="text-magic-accent" />
                    <span>{formatDate(report.createdAt)}</span>
                  </div>
                </div>

                <button
                  onClick={() => setClaimingId(report.id)}
                  className="w-full py-3.5 bg-lavender-soft text-text-primary font-bold rounded-xl hover:bg-magic-accent hover:text-white transition-all active:scale-95 text-[14px]"
                >
                  Ini Milik Saya
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-white rounded-4xl border border-dashed border-gray-200">
          <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
            <PackageSearch size={48} />
          </div>
          <h2 className="text-2xl font-bold text-gray-400">Belum ada barang temuan.</h2>
          <p className="text-gray-400 mt-2">Semua barang yang ditemukan sudah kembali ke pemiliknya!</p>
        </div>
      )}

      {/* Claim Modal */}
      <AnimatePresence>
        {claimingId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setClaimingId(null)}
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-4xl p-8 max-w-lg w-full relative z-10 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-4">Ajukan Klaim Kepemilikan</h2>
              <p className="text-gray-500 mb-6">
                Silakan tuliskan bukti tambahan atau catatan untuk admin (misal: "Jaket ini ada nama saya di labelnya"). Admin akan memverifikasi sebelum menyetujui.
              </p>
              
              <textarea
                rows={4}
                className="w-full p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-magic-accent transition-all mb-6"
                placeholder="Catatan tambahan untuk verifikasi..."
                value={claimNote}
                onChange={(e) => setClaimNote(e.target.value)}
              />

              <div className="flex gap-3">
                <button 
                  onClick={() => setClaimingId(null)}
                  className="flex-1 py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                >
                  Batal
                </button>
                <button 
                  onClick={() => handleClaim(claimingId)}
                  className="flex-2 py-4 magic-gradient text-white font-bold rounded-2xl shadow-lg hover:scale-105 transition-all"
                >
                  Klaim Sekarang
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
