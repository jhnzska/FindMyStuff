import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs, doc, updateDoc, serverTimestamp, getDoc, increment } from "firebase/firestore";
import { db } from "../lib/firebase";
import { motion } from "motion/react";
import { CheckCircle2, XCircle, AlertCircle, User, Package } from "lucide-react";
import { formatDate } from "../lib/utils";

export default function ClaimManagement() {
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchClaims = async () => {
    try {
      const q = query(collection(db, "claims"), where("status", "==", "pending"));
      const snap = await getDocs(q);
      
      const claimsWithReports = await Promise.all(snap.docs.map(async (claimDoc) => {
        const claimData = claimDoc.data() as any;
        const claim = { id: claimDoc.id, ...claimData };
        const reportDoc = await getDoc(doc(db, "reports", claim.reportId));
        return { ...claim, report: reportDoc.exists() ? reportDoc.data() : null };
      }));
      
      setClaims(claimsWithReports);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const handleApprove = async (claim: any) => {
    try {
      // 1. Mark claim as approved
      await updateDoc(doc(db, "claims", claim.id), {
        status: "approved",
        processedAt: serverTimestamp()
      });

      // 2. Mark report as claimed (returned)
      await updateDoc(doc(db, "reports", claim.reportId), {
        status: "claimed",
        claimedByUid: claim.claimantUid,
        claimedAt: serverTimestamp()
      });

      // 3. Give Honesty Points to the person who found and reported the item (the penemu)
      if (claim.report && claim.report.reporterUid) {
        await updateDoc(doc(db, "users", claim.report.reporterUid), {
          honestyPoints: increment(50) // Give 50 points
        });
      }

      setClaims(claims.filter(c => c.id !== claim.id));
      alert("Klaim disetujui! Barang resmi dikembalikan dan poin kejujuran telah diberikan kepada penemu.");
    } catch (error) {
      console.error(error);
      alert("Gagal memproses klaim.");
    }
  };

  const handleReject = async (id: string) => {
    try {
      await updateDoc(doc(db, "claims", id), {
        status: "rejected",
        processedAt: serverTimestamp()
      });
      setClaims(claims.filter(c => c.id !== id));
      alert("Klaim ditolak.");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Claim Management</h1>
        <p className="text-gray-500">Verifikasi pengakuan kepemilikan barang dan berikan apresiasi kepada penemu.</p>
      </header>

      {loading ? (
        <div className="space-y-4">
           {[...Array(2)].map((_, i) => <div key={i} className="h-40 bg-gray-100 rounded-3xl animate-pulse" />)}
        </div>
      ) : claims.length > 0 ? (
        <div className="grid gap-6">
          {claims.map((claim) => (
            <motion.div
              layout
              key={claim.id}
              className="bg-white p-8 rounded-4xl shadow-sm border border-gray-50 flex flex-col md:flex-row gap-8"
            >
              <div className="flex-1 space-y-4">
                 <div className="flex items-center gap-3 text-magic-accent bg-magic-lavender-light w-fit px-4 py-1 rounded-full font-bold text-xs uppercase">
                    <AlertCircle size={14} /> Permintaan Klaim Baru
                 </div>
                 
                 <div className="flex items-start gap-4">
                    <div className="h-12 w-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400">
                       <User />
                    </div>
                    <div>
                       <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Pengklaim (Mengaku Pemilik)</p>
                       <p className="font-bold text-lg">{claim.claimantName}</p>
                       <p className="text-sm text-gray-500 italic mt-2">" {claim.note || 'Tidak ada catatan tambahan.'} "</p>
                    </div>
                 </div>

                 <div className="flex items-start gap-4 pt-4 border-t border-gray-50">
                    <div className="h-12 w-12 bg-magic-pink-light rounded-2xl flex items-center justify-center text-magic-pink-dark">
                       <Package />
                    </div>
                    <div>
                       <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Data Barang di Galeri</p>
                       <p className="font-bold text-lg">{claim.report?.title}</p>
                       <p className="text-sm text-gray-500">Ditemukan oleh: <span className="font-bold text-magic-accent">{claim.report?.reporterName}</span></p>
                    </div>
                 </div>
              </div>

              <div className="flex md:flex-col justify-center gap-3 md:w-48">
                 <button 
                  onClick={() => handleApprove(claim)}
                  className="flex-1 flex items-center justify-center gap-2 py-4 bg-green-500 text-white font-bold rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all"
                 >
                    <CheckCircle2 size={20} /> Setujui
                 </button>
                 <button 
                  onClick={() => handleReject(claim.id)}
                  className="flex-1 flex items-center justify-center gap-2 py-4 bg-red-50 text-red-500 font-bold rounded-2xl hover:bg-red-100 transition-all"
                 >
                    <XCircle size={20} /> Tolak
                 </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-white rounded-4xl border border-dashed border-gray-200">
           <AlertCircle size={48} className="mx-auto text-gray-200 mb-4" />
           <p className="text-gray-400 font-bold">Belum ada permintaan klaim baru.</p>
        </div>
      )}
    </div>
  );
}
