import React, { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { motion } from "motion/react";
import { Users, Trash2, Shield, User as UserIcon, Mail } from "lucide-react";
import { useAuth } from "../lib/AuthContext";

export default function UserManagement() {
  const { profile } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const snap = await getDocs(collection(db, "users"));
      setUsers(snap.docs.map(doc => {
        const data = doc.data();
        return { 
          ...data,
          uid: doc.id, // Force uid to match the Firestore Document ID
          email: data.email || "No Email",
          name: data.name || "Anonymous",
          role: data.role || "user",
          honestyPoints: data.honestyPoints ?? 0
        };
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, "users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (uid: string) => {
    if (uid === profile?.uid) return alert("Anda tidak bisa menghapus diri sendiri!");
    if (!confirm("Apakah Anda yakin ingin menghapus user ini?")) return;
    
    try {
      console.log("Memulai penghapusan user:", uid);
      
      // Delete from Firestore
      try {
        await deleteDoc(doc(db, "users", uid));
        console.log("Firestore deletion success for:", uid);
      } catch (error) {
        console.error("Firestore specific error:", error);
        handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
      }
      
      // Attempt to delete from Auth (ignore errors if mock user)
      try {
        const response = await fetch(`/api/admin/users/${uid}`, { method: "DELETE" });
        if (!response.ok) {
          const errData = await response.json();
          console.warn("Auth deletion failed but proceeding:", errData);
        }
      } catch (authErr) {
        console.warn("Auth deletion network error (likely mock user):", authErr);
      }
      
      setUsers(prevUsers => prevUsers.filter(u => u.uid !== uid));
      alert("User berhasil dihapus.");
    } catch (error) {
      console.error("Delete user overall failure:", error);
      alert("Gagal menghapus user. Periksa koneksi dan coba lagi.");
    }
  };

  const toggleRole = async (user: any) => {
    const newRole = user.role === "admin" ? "user" : "admin";
    try {
      await updateDoc(doc(db, "users", user.uid), { role: newRole });
      setUsers(users.map(u => u.uid === user.uid ? { ...u, role: newRole } : u));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold">User Management</h1>
        <p className="text-gray-500">Kelola hak akses dan data pengguna secara terintegrasi.</p>
      </header>

      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-magic-bg/30 border-b border-gray-50 text-[11px] font-bold text-text-secondary uppercase tracking-widest">
                <th className="px-8 py-5">Pengguna</th>
                <th className="px-8 py-5">Email</th>
                <th className="px-8 py-5">Role</th>
                <th className="px-8 py-5">Points</th>
                <th className="px-8 py-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                   <td colSpan={5} className="px-8 py-10 text-center animate-pulse text-gray-400">Memuat data...</td>
                </tr>
              ) : users.map((u) => (
                <tr key={u.uid} className="hover:bg-magic-bg/10 transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-lavender-soft flex items-center justify-center font-bold text-text-primary">
                        {u.name.charAt(0)}
                      </div>
                      <span className="font-bold text-text-primary">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                       <Mail size={14} className="opacity-40" />
                       {u.email}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <button 
                      onClick={() => toggleRole(u)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase transition-all",
                        u.role === "admin" ? "bg-purple-100 text-purple-600" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      )}
                    >
                      {u.role === "admin" ? <Shield size={12} /> : <UserIcon size={12} />}
                      {u.role}
                    </button>
                  </td>
                  <td className="px-8 py-5">
                    <span className="font-bold text-lg text-magic-accent">{u.honestyPoints}</span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => handleDelete(u.uid)}
                      className="p-3 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
