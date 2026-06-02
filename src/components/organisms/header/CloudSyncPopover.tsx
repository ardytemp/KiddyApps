import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Database, CheckCircle2, CloudOff, RefreshCw } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface CloudSyncPopoverProps {
  show: boolean;
  isSyncing: boolean;
  syncProgress: number;
  currentSyncItem: string | null;
  isFirebasePlaceholder: boolean;
  isCloudEnabled: boolean;
  lastSaved: string | null;
  recentLogs: any[];
  onManualSync: () => Promise<void>;
}

export function CloudSyncPopover({
  show,
  isSyncing,
  syncProgress,
  currentSyncItem,
  isFirebasePlaceholder,
  isCloudEnabled,
  lastSaved,
  recentLogs,
  onManualSync
}: CloudSyncPopoverProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 350, damping: 25 }}
          className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-black/5 p-4 z-[999] text-left"
        >
          {/* Popover Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
            <div className="flex items-center gap-2">
              <div className={cn(
                "p-1.5 rounded-lg",
                isSyncing ? "bg-amber-500/10 text-amber-500" : isFirebasePlaceholder ? "bg-blue-500/10 text-blue-500" : !isCloudEnabled ? "bg-slate-100 text-slate-400" : "bg-emerald-500/10 text-emerald-500"
              )}>
                <Database size={14} />
              </div>
              <div>
                <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-900 dark:text-white leading-tight">Perlindungan Basis Data</h4>
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 block">IndexedDB ⟷ Cloud Sync</span>
              </div>
            </div>
            <div className="flex items-center">
              {isSyncing ? (
                <span className="text-[8px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 animate-pulse">Menyinkronkan</span>
              ) : isFirebasePlaceholder ? (
                <span className="text-[8px] font-black uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">Demo Lokal</span>
              ) : !isCloudEnabled ? (
                <span className="text-[8px] font-black uppercase text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200">DB Lokal Saja</span>
              ) : (
                <span className="text-[8px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">Aman</span>
              )}
            </div>
          </div>

          {/* Active Backup Progress State Indicator */}
          {isSyncing ? (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800 mb-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">Menyinkronkan...</span>
                <span className="text-[10px] font-black text-slate-900 dark:text-white tabular-nums">{syncProgress}%</span>
              </div>
              
              {/* Visual Progress Bar */}
              <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-2">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${syncProgress}%` }}
                  transition={{ ease: "easeInOut", duration: 0.3 }}
                  className="h-full bg-gradient-to-r from-amber-500 to-indigo-600 rounded-full"
                />
              </div>
              
              {/* Current syncing item stream label */}
              {currentSyncItem && (
                <div className="flex items-center gap-1.5 text-[8px] font-black uppercase text-slate-400 truncate tracking-tight">
                  <span className="w-1 h-1 rounded-full bg-amber-500 animate-pulse shrink-0" />
                  <span className="truncate">{currentSyncItem}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800 mb-3 flex flex-col items-center text-center">
              {isFirebasePlaceholder ? (
                <>
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 mb-2">
                    <Database size={18} />
                  </div>
                  <h5 className="text-[10px] font-black text-blue-600 uppercase tracking-tight">Demo Mode & Lokal DB</h5>
                  <p className="text-[9px] text-slate-400 max-w-[210px] mt-0.5 leading-snug">Data disimpan aman secara offline di peramban ini (IndexedDB). Jalankan <strong>Set up Firebase</strong> di panel AI Studio untuk sinkronisasi cloud.</p>
                </>
              ) : isCloudEnabled ? (
                <>
                  <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 mb-2">
                    <CheckCircle2 size={18} />
                  </div>
                  <h5 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-tight">Semua Data Dicadangkan</h5>
                  <p className="text-[9px] text-slate-400 max-w-[210px] mt-0.5 leading-snug">Berkas siswa lokal dan matriks penilaian telah tersinkronisasi penuh dengan server cloud.</p>
                  
                  {lastSaved && (
                    <div className="mt-2 text-[8px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                      <span>Terakhir disinkronkan:</span>
                      <span className="text-slate-600 dark:text-slate-300 font-extrabold">{lastSaved}</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
                    <CloudOff size={18} />
                  </div>
                  <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-tight font-mono">Proteksi Cloud Nonaktif</h5>
                  <p className="text-[9px] text-slate-400 max-w-[210px] mt-0.5 leading-snug">Berkas Anda tersimpan aman di database offline. Aktifkan fitur Cloud untuk mencadangkan secara otomatis.</p>
                </>
              )}
            </div>
          )}

          {/* Quick backup force button */}
          {!isFirebasePlaceholder && isCloudEnabled && (
            <button
              onClick={onManualSync}
              disabled={isSyncing}
              className={cn(
                "w-full py-2 bg-black text-white hover:bg-slate-800 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer active:scale-[0.98]",
                isSyncing && "opacity-50 cursor-not-allowed bg-slate-100 text-slate-400"
              )}
            >
              {!isSyncing && <RefreshCw size={10} className={cn(isSyncing && "animate-spin")} />}
              {isSyncing ? "Menyimpan Berkas..." : "Sinkronkan"}
            </button>
          )}

          {isFirebasePlaceholder && (
            <button
              disabled
              className="w-full py-2 bg-slate-100 text-slate-400 border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-not-allowed"
            >
              Fitur Cloud Nonaktif (Demo)
            </button>
          )}

          {/* Sync Status Log Stream list inside Popover */}
          {!isFirebasePlaceholder && recentLogs.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Riwayat Sinkronisasi Terbaru</span>
              <div className="space-y-1">
                {recentLogs.map((log: any) => (
                  <div key={log.id} className="flex items-center justify-between text-[9px] p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="flex items-center gap-1.5 truncate max-w-[200px]">
                      <div className={cn(
                        "w-1.5 h-1.5 rounded-full shrink-0",
                        log.status === "success" ? "bg-emerald-500" : "bg-rose-500"
                      )} />
                      <span className="font-bold text-slate-600 dark:text-slate-300 truncate">{log.message}</span>
                    </div>
                    <span className="text-[8px] text-slate-400 shrink-0 font-medium font-mono">
                      {new Date(log.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
