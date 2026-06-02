import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { User, Mail, Shield } from 'lucide-react';

export function ProfileModule() {
  const { user } = useAuth();

  if (!user) {
    return <div className="p-6 text-sm text-slate-500">Memuat profil...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
            <User size={20} />
        </div>
        <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Profil Google</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Informasi akun yang sedang login</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center gap-4">
            {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || 'User'} className="w-16 h-16 rounded-full" />
            ) : (
                <div className="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-xl">
                    {user.displayName ? user.displayName[0] : 'U'}
                </div>
            )}
            <div>
                <h3 className="text-lg font-black text-slate-900">{user.displayName || 'Pengguna'}</h3>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Mail size={14} />
                    {user.email}
                </div>
            </div>
        </div>
        <div className="border-t border-slate-100 pt-4 mt-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <Shield size={14} />
                User ID
            </div>
            <p className="text-[10px] font-mono text-slate-600 mt-1 break-all">{user.uid}</p>
        </div>
      </div>
    </div>
  );
}
