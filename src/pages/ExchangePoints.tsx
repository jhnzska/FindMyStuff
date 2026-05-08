import React from "react";
import { Gift, Zap, Coffee, ShoppingBag } from "lucide-react";
import { useAuth } from "../lib/AuthContext";
import { motion } from "motion/react";

export default function ExchangePoints() {
  const { profile } = useAuth();

  const rewards = [
    { name: "Voucher Kantin", points: 500, icon: <Coffee />, color: "bg-blue-50 text-blue-600" },
    { name: "Buku Tulis Eksklusif", points: 800, icon: <ShoppingBag />, color: "bg-purple-50 text-purple-600" },
    { name: "Kaos FindMyStuff", points: 1200, icon: <Zap />, color: "bg-orange-50 text-orange-600" },
    { name: "Voucher Pulsa 10k", points: 1500, icon: <Gift />, color: "bg-green-50 text-green-600" },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-text-primary">Tukar Honesty Points</h1>
        <p className="text-text-secondary max-w-lg mx-auto">
          Terima kasih atas kejujuran Anda! Tukarkan poin yang Anda kumpulkan dengan berbagai reward menarik dari sekolah.
        </p>
      </header>

      <div className="widget-gradient rounded-[40px] p-10 text-white text-center shadow-2xl relative overflow-hidden">
        <p className="text-pink-100 font-bold uppercase tracking-widest text-xs mb-2">Total Poin Kamu Saat Ini</p>
        <div className="text-7xl font-black">{profile?.honestyPoints}</div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {rewards.map((reward, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-[32px] border border-pink-soft/20 flex items-center justify-between group hover:shadow-xl transition-all"
          >
            <div className="flex items-center gap-5">
              <div className={`${reward.color} w-14 h-14 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform`}>
                {reward.icon}
              </div>
              <div>
                <p className="font-bold text-lg text-text-primary">{reward.name}</p>
                <p className="text-sm text-text-secondary font-medium">{reward.points} Points</p>
              </div>
            </div>
            <button 
              disabled={(profile?.honestyPoints || 0) < reward.points}
              className="px-6 py-3 bg-lavender-soft text-text-primary font-bold rounded-xl hover:bg-magic-accent hover:text-white disabled:opacity-50 disabled:bg-gray-100 disabled:text-gray-400 transition-all font-sans text-sm"
            >
              Tukar
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
