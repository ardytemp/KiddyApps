import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Palette, Sparkles, School, Cloud, Settings as SettingsIcon, FileText, 
  Activity, Clock, Book, Save, X, PenTool
} from 'lucide-react';
import { useAppTheme } from '../../context/ThemeContext';
import { AtomText } from '../atoms/CommonAtoms';
import { getSchoolProfile, saveSchoolProfile } from '../../services/settingsService';
import { getReportSettings, saveReportSettings } from '../../services/reportSettingsService';
import { SchoolProfile, Aspect, ReportSettings } from '../../types';
import { db } from '../../lib/db';
import { cn } from '../../lib/utils';

// Import New Tab Components
import { SettingsVisualTab } from './settings/SettingsVisualTab';
import { SettingsPedagogyTab } from './settings/SettingsPedagogyTab';
import { SettingsIdentityTab } from './settings/SettingsIdentityTab';
import { SettingsSignatureTab } from './settings/SettingsSignatureTab';
import { SettingsSyncTab } from './settings/SettingsSyncTab';
import { SettingsAdvanceTab } from './settings/SettingsAdvanceTab';

// Import Shared Molecules
import { MoleculeTabButton } from '../molecules/SettingsMolecules';

export const OrganismAppSettings: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { theme, updateTheme, resetTheme } = useAppTheme();
  const [activeTab, setActiveTab] = useState<'pedagogy' | 'identity' | 'signature' | 'sync' | 'advance'>('pedagogy');
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile | null>(null);
  const [reportSettings, setReportSettings] = useState<ReportSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [dbStats, setDbStats] = useState({ students: 0, assessments: 0, photos: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getSchoolProfile().then(setSchoolProfile);
    getReportSettings().then(setReportSettings);
    loadStats();
  }, []);

  const loadStats = async () => {
    const s = await db.students.count();
    const a = await db.assessments.get('current');
    const p = await db.photos.count();
    setDbStats({ 
        students: s, 
        assessments: a ? Object.keys(a.data).length : 0, 
        photos: p 
    });
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    if (schoolProfile) {
      const updated = { ...schoolProfile, updatedAt: Date.now() };
      await saveSchoolProfile(updated);
      if (updated.enableCloudSync) {
        try {
            const { syncService } = await import('../../lib/firebaseService');
            await syncService.saveSettings(updated);
        } catch (err) { console.error("Cloud settings sync failed:", err); }
      }
    }
    if (reportSettings) await saveReportSettings(reportSettings);
    window.dispatchEvent(new CustomEvent('app-settings-updated'));
    setTimeout(() => setIsSaving(false), 800);
  };

  const base64ToBlob = (base64String: string): Blob => {
    try {
      const arr = base64String.split(',');
      const mime = arr[0].match(/:(.*?);/)![1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new Blob([u8arr], { type: mime });
    } catch (e) {
      return new Blob([], { type: 'image/png' });
    }
  };

  const exportData = async () => {
    try {
      const students = await db.students.toArray();
      const assessments = await db.assessments.toArray();
      const settings = await db.settings.toArray();
      const narratives = await db.narratives.toArray();
      const events = await db.events.toArray();
      const tasks = await db.tasks.toArray();
      const photosRaw = await db.photos.toArray();
      
      const photos = photosRaw.map(p => ({
        id: p.id,
        studentId: p.studentId,
        aspectId: p.aspectId,
        indicatorId: p.indicatorId,
        previewUrl: p.previewUrl,
        createdAt: p.createdAt
      }));

      const downloadData = { 
        app: 'KiddyAssess Pro', 
        version: '3.0', 
        exportDate: new Date().toISOString(), 
        payload: { 
          students, 
          assessments, 
          settings, 
          narratives, 
          events, 
          tasks, 
          photos 
        } 
      };

      const blob = new Blob([JSON.stringify(downloadData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `KA_Full_Backup_${new Date().toISOString().split('T')[0]}_${new Date().toTimeString().split(' ')[0].replace(/:/g, '')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Gagal mengekspor pencadangan penuh.");
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const backup = JSON.parse(text);

      if (backup.app !== 'KiddyAssess Pro' && backup.app !== 'KiddyAssess') {
        alert("FORMAT TIDAK VALID: Berkas ini bukan cadangan KiddyAssess.");
        return;
      }

      if (!confirm(`KONFIRMASI RESTORASI: Anda akan menimpa seluruh database lokal dengan data cadangan tanggal ${new Date(backup.exportDate || Date.now()).toLocaleString('id-ID')}. Tindakan ini menghapus data saat ini. Lanjutkan?`)) {
        return;
      }

      setIsSaving(true);
      const payload = backup.payload;

      // 1. Students
      if (payload.students) {
        await db.students.clear();
        await db.students.bulkPut(payload.students);
      }

      // 2. Assessments
      if (payload.assessments) {
        await db.assessments.clear();
        if (Array.isArray(payload.assessments)) {
          await db.assessments.bulkPut(payload.assessments);
        } else {
          await db.assessments.put({ id: 'current', data: payload.assessments });
        }
      }

      // 3. Settings
      if (payload.settings) {
        await db.settings.clear();
        await db.settings.bulkPut(payload.settings);
      }

      // 4. Narratives
      if (payload.narratives) {
        await db.narratives.clear();
        await db.narratives.bulkPut(payload.narratives);
      }

      // 5. Events
      if (payload.events) {
        await db.events.clear();
        await db.events.bulkPut(payload.events);
      }

      // 6. Tasks
      if (payload.tasks) {
        await db.tasks.clear();
        await db.tasks.bulkPut(payload.tasks);
      }

      // 7. Photos
      if (payload.photos) {
        await db.photos.clear();
        const restoredPhotos = [];
        for (const p of payload.photos) {
          let photoBlob: Blob;
          try {
            if (p.previewUrl && p.previewUrl.startsWith('data:')) {
              photoBlob = base64ToBlob(p.previewUrl);
            } else {
              photoBlob = new Blob([], { type: 'image/png' });
            }
          } catch (err) {
            photoBlob = new Blob([], { type: 'image/png' });
          }

          restoredPhotos.push({
            id: p.id,
            studentId: p.studentId,
            aspectId: p.aspectId,
            indicatorId: p.indicatorId,
            blob: photoBlob,
            previewUrl: p.previewUrl,
            createdAt: p.createdAt
          });
        }
        if (restoredPhotos.length > 0) {
          await db.photos.bulkPut(restoredPhotos);
        }
      }

      alert("RESTORASI BERHASIL: Seluruh database berhasil dipulihkan!");
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("GAGAL RESTORASI: Berkas tidak didukung atau rusak.");
    } finally {
      setIsSaving(false);
      if (e.target) e.target.value = '';
    }
  };

  const clearData = async () => {
    if (confirm("KONFIRMASI KRITIKAL: Hapus semua data murid dan penilaian? Tindakan ini tidak bisa dibatalkan.")) {
        await db.students.clear();
        await db.assessments.clear();
        await db.photos.clear();
        await db.events.clear();
        await db.tasks.clear();
        await db.narratives.clear();
        window.location.reload();
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-slate-50 relative font-mono transition-colors duration-500 w-full h-full">
        <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col shrink-0">
            <div className="p-4 md:p-6 border-b border-slate-200">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-slate-900 rounded-xl shadow-lg text-white"><SettingsIcon size={16} /></div>
                    <AtomText variant="h2" className="text-sm font-black tracking-widest leading-none uppercase text-slate-900">Pengaturan Platform</AtomText>
                </div>
            </div>
            <div className="flex-1 p-3 flex md:flex-col gap-1 overflow-x-auto md:overflow-x-visible custom-scrollbar">
                <MoleculeTabButton active={activeTab === 'pedagogy'} onClick={() => setActiveTab('pedagogy')} icon={<Sparkles size={18} />} label="Fitur & AI" desc="Utilitas Guru" />
                <MoleculeTabButton active={activeTab === 'identity'} onClick={() => setActiveTab('identity')} icon={<School size={18} />} label="Profil Sekolah" desc="Identitas Resmi" />
                <MoleculeTabButton active={activeTab === 'signature'} onClick={() => setActiveTab('signature')} icon={<PenTool size={18} />} label="Ttd & Stempel" desc="Atur Stempel Resmi" />
                <MoleculeTabButton active={activeTab === 'sync'} onClick={() => setActiveTab('sync')} icon={<Cloud size={18} />} label="Cadangan Cloud" desc="Penyimpanan Data" />
                <MoleculeTabButton active={activeTab === 'advance'} onClick={() => setActiveTab('advance')} icon={<Activity size={18} />} label="Admin Sistem" desc="Alat Database" />
            </div>
            <div className="p-6 border-t border-slate-200 hidden md:block mt-auto">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <div className="flex items-center gap-2 mb-2"><Clock size={16} className="text-slate-400" /><span className="text-[10px] font-black uppercase text-slate-400">Pembaruan</span></div>
                    <p className="text-[10px] font-bold text-slate-400 leading-relaxed uppercase tracking-tighter">Perubahan disimpan secara manual.</p>
                </div>
            </div>
        </aside>

        <main className="flex-1 flex flex-col min-w-0 bg-white overflow-hidden">
            <header className="px-6 py-4 flex items-center justify-between shrink-0 border-b border-slate-200 bg-white shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] z-10">
                <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">
                    {activeTab === 'pedagogy' && "AI & Pelaporan"} {activeTab === 'identity' && "Profil Sekolah"} {activeTab === 'signature' && "Ttd & Stempel Resmi"} {activeTab === 'sync' && "Cloud Sync"} {activeTab === 'advance' && "System Admin"}
                </h2>
                {onClose && (
                    <button onClick={onClose} className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center hover:bg-slate-100 text-slate-400 transition-colors">
                        <X size={16} />
                    </button>
                )}
            </header>

            <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar">
                <div className="max-w-4xl mx-auto h-full">
                    {activeTab === 'pedagogy' && <SettingsPedagogyTab schoolProfile={schoolProfile} setSchoolProfile={setSchoolProfile} />}
                    {activeTab === 'identity' && schoolProfile && <SettingsIdentityTab schoolProfile={schoolProfile} setSchoolProfile={setSchoolProfile} />}
                    {activeTab === 'signature' && schoolProfile && <SettingsSignatureTab schoolProfile={schoolProfile} setSchoolProfile={setSchoolProfile} />}
                    {activeTab === 'sync' && <SettingsSyncTab schoolProfile={schoolProfile} setSchoolProfile={setSchoolProfile} dbStats={dbStats} exportData={exportData} />}
                    {activeTab === 'advance' && <SettingsAdvanceTab dbStats={dbStats} exportData={exportData} importData={() => fileInputRef.current?.click()} clearDb={clearData} resetVisuals={resetTheme} />}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleImportFile} accept=".json" className="hidden" />
            </div>

            <footer className="px-6 py-4 border-t border-slate-200 bg-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /><span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Pengaturan Terkonfigurasi</span></div>
                <div className="flex gap-3">
                    {onClose && <button onClick={onClose} className="px-6 py-3 rounded-xl text-[10px] font-black tracking-widest uppercase text-slate-400 hover:text-slate-900 transition-all">Batal</button>}
                    <button onClick={handleSaveProfile} disabled={isSaving} className="px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-black transition-all shadow-xl shadow-black/10 disabled:opacity-50">
                        {isSaving ? <Activity size={14} className="animate-spin" /> : <Save size={14} />}
                        {isSaving ? "Menyimpan..." : "Simpan Konfigurasi"}
                    </button>
                </div>
            </footer>
        </main>
    </div>
  );
};
