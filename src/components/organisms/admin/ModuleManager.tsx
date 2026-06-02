import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { APP_MODULES } from '../../../registry/appModules';
import { AppModule } from '../../../types';
import { motion } from 'motion/react';
import { Settings, ToggleLeft, ToggleRight, Info } from 'lucide-react';

export function ModuleManager() {
  const { user } = useAuth();
  const [modules, setModules] = useState<AppModule[]>(APP_MODULES);

  // Only allow Admin/Master
  if (!user || (user.role !== 'MASTER' && user.role !== 'SUPER_USER')) {
    return <div className="p-4 text-xs font-bold text-slate-500">Akses Ditolak</div>;
  }

  const toggleModule = (id: string) => {
    setModules(prev => prev.map(m => m.id === id ? { ...m, enabled: !m.enabled } : m));
    // In a real app, save to db/settings
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Settings size={20} />
        </div>
        <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Pengaturan Modul</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Aktifkan/Nonaktifkan modul sistem</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((m) => (
          <motion.div 
            key={m.id}
            className={`p-4 rounded-2xl border-2 ${m.enabled ? 'border-indigo-100 bg-white' : 'border-slate-100 bg-slate-50/50'}`}
          >
            <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${m.enabled ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                        {m.icon ? <m.icon size={16} /> : <Info size={16} />}
                    </div>
                    <h3 className={`text-xs font-black uppercase ${m.enabled ? 'text-slate-900' : 'text-slate-400'}`}>{m.name}</h3>
                </div>
                <button onClick={() => toggleModule(m.id)}>
                    {m.enabled ? <ToggleRight className="text-indigo-600" /> : <ToggleLeft className="text-slate-300" />}
                </button>
            </div>
            <p className="text-[10px] font-medium text-slate-500 mt-3 leading-snug">{m.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
