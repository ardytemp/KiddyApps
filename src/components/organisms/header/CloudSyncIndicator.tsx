import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { RefreshCw, Database, CloudOff, Cloud } from "lucide-react";
import { cn } from "../../../lib/utils";
import { isFirebasePlaceholder } from "../../../lib/firebase";
import { getSchoolProfile } from "../../../services/settingsService";
import { syncAnalyticsService } from "../../../services/syncAnalyticsService";
import { CloudSyncPopover } from "./CloudSyncPopover";

interface CloudSyncIndicatorProps {
  isSyncing: boolean;
  syncProgress: number;
  currentSyncItem: string | null;
  triggerSync: () => Promise<void>;
  lastSaved: string | null;
}

export function CloudSyncIndicator({ 
  isSyncing, 
  syncProgress, 
  currentSyncItem, 
  triggerSync, 
  lastSaved 
}: CloudSyncIndicatorProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [isCloudEnabled, setIsCloudEnabled] = useState(() => !isFirebasePlaceholder);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const loadSettingsAndLogs = useCallback(async () => {
    try {
      const profile = await getSchoolProfile();
      setIsCloudEnabled(isFirebasePlaceholder ? false : (profile?.enableCloudSync ?? false));
      const history = await syncAnalyticsService.getLogs();
      setRecentLogs(history.slice(0, 3)); // Latest 3 logs
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    loadSettingsAndLogs();
    
    window.addEventListener("app-settings-updated", loadSettingsAndLogs);
    window.addEventListener("app-sync-completed", loadSettingsAndLogs);
    return () => {
      window.removeEventListener("app-settings-updated", loadSettingsAndLogs);
      window.removeEventListener("app-sync-completed", loadSettingsAndLogs);
    };
  }, [loadSettingsAndLogs]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleManualSync = async () => {
    if (isSyncing || !isCloudEnabled || isFirebasePlaceholder) return;
    await triggerSync();
    loadSettingsAndLogs();
  };

  return (
    <div className="relative font-sans select-none" ref={dropdownRef}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className={cn(
          "w-10 h-10 flex items-center justify-center rounded-2xl transition-all relative overflow-hidden group cursor-pointer active:scale-95",
          isSyncing 
            ? "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20" 
            : isFirebasePlaceholder
              ? "bg-blue-500/10 text-blue-600 hover:bg-blue-500/20"
              : !isCloudEnabled 
                ? "bg-slate-100/80 text-slate-400 hover:bg-slate-100 hover:text-slate-500" 
                : "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
        )}
        title={isSyncing ? `Progres cadangan: ${syncProgress}%` : isFirebasePlaceholder ? "Demo Mode (Offline-first)" : !isCloudEnabled ? "Cadangan Cloud Mati" : "Cadangan Cloud Aman"}
      >
        <AnimatePresence mode="wait">
          {isSyncing ? (
            <motion.div
              key="syncing"
              initial={{ rotate: 0 }}
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className="relative"
            >
              <RefreshCw size={18} />
            </motion.div>
          ) : isFirebasePlaceholder ? (
            <motion.div key="demo" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <Database size={18} />
            </motion.div>
          ) : !isCloudEnabled ? (
            <motion.div key="disabled" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <CloudOff size={18} />
            </motion.div>
          ) : (
            <motion.div key="active" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative flex items-center justify-center">
              <Cloud size={18} />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-500 rounded-full">
                <span className="absolute inset-0 w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping opacity-75" />
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      <CloudSyncPopover
        show={showDropdown}
        isSyncing={isSyncing}
        syncProgress={syncProgress}
        currentSyncItem={currentSyncItem}
        isFirebasePlaceholder={isFirebasePlaceholder}
        isCloudEnabled={isCloudEnabled}
        lastSaved={lastSaved}
        recentLogs={recentLogs}
        onManualSync={handleManualSync}
      />
    </div>
  );
}
