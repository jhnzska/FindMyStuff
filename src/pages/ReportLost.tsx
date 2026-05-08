import React, { useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Type, FileText, Send, HelpCircle, Camera, X } from "lucide-react";
import { motion } from "motion/react";

import { compressImage } from "../lib/imageUtils";

export default function ReportLost() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    imageUrl: ""
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Basic check for extreme sizes (e.g. 10MB+) to prevent browser lag
      if (file.size > 10 * 1024 * 1024) {
        alert("File terlalu besar (maksimal 10MB).");
        e.target.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const compressed = await compressImage(reader.result as string);
          setFormData({ ...formData, imageUrl: compressed });
        } catch (error) {
          console.error("Compression error:", error);
          alert("Gagal memproses gambar.");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setLoading(true);
    try {
      await addDoc(collection(db, "reports"), {
        ...formData,
        type: "lost",
        status: "pending",
        reporterUid: profile.uid,
        reporterName: profile.name,
        createdAt: serverTimestamp(),
      });
      alert("Laporan kehilangan berhasil dikirim!");
      navigate("/app");
    } catch (error) {
      console.error("Submission error:", error);
      alert("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <header className="mb-12">
        <h1 className="text-3xl font-bold">Lapor Barang Hilang</h1>
        <p className="text-gray-500">Jangan khawatir, kami akan membantu menyebarkan informasi ini ke seluruh sekolah.</p>
      </header>

      <motion.form 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit} 
        className="space-y-6"
      >
        <div className="bg-white p-8 rounded-3xl shadow-sm space-y-6 border border-gray-50">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
              <Type size={18} className="text-magic-pink-dark" /> Nama Barang yang Hilang
            </label>
            <input
              required
              type="text"
              placeholder="Contoh: Jaket Biru XL, Tumbler Biru Tua, dll"
              className="w-full p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-magic-pink transition-all"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
              <FileText size={18} className="text-magic-pink-dark" /> Detail & Ciri-ciri
            </label>
            <textarea
              required
              rows={4}
              placeholder="Jelaskan detail barang (ada stiker apa, merk apa, isi di dalamnya apa, dll)"
              className="w-full p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-magic-pink transition-all"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
              <Camera size={18} className="text-magic-pink-dark" /> Foto Barang (Opsional)
            </label>
            
            <div className="flex flex-col gap-4">
              {formData.imageUrl && (
                <div className="relative w-40 h-40 rounded-2xl overflow-hidden border-2 border-pink-soft shadow-sm">
                  <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => setFormData({ ...formData, imageUrl: "" })}
                    className="absolute top-2 right-2 bg-white/80 backdrop-blur-md p-1.5 rounded-full text-red-500 hover:bg-white transition-all shadow-sm"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
              
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="image-upload"
                />
                <label 
                  htmlFor="image-upload"
                  className="flex items-center justify-center gap-3 w-full p-6 border-2 border-dashed border-pink-soft rounded-[24px] cursor-pointer hover:bg-pink-soft/20 transition-all group"
                >
                  <div className="w-10 h-10 bg-pink-soft rounded-xl flex items-center justify-center text-magic-accent group-hover:scale-110 transition-transform">
                    <Camera size={20} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-text-primary">Pilih Foto Barang</p>
                    <p className="text-[11px] text-text-secondary opacity-60">Format JPG, PNG (Maks 1MB)</p>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-pink-50 p-6 rounded-3xl border border-pink-100 flex gap-4 text-pink-700">
          <HelpCircle className="flex-shrink-0" />
          <p className="text-sm">
            Tips: Pastikan deskripsi Anda cukup detail sehingga admin dapat memverifikasi jika ada barang serupa yang ditemukan.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-pink-500 text-white py-5 px-8 rounded-3xl font-bold shadow-xl hover:bg-pink-600 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {loading ? (
            <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
          ) : (
            <>
              <Search size={20} />
              Cari & Laporkan
            </>
          )}
        </button>
      </motion.form>
    </div>
  );
}
