import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Palette, X, Sparkles, Check } from 'lucide-react';
import { useAppTheme } from '../../../context/ThemeContext';
import { getSchoolProfile, saveSchoolProfile } from '../../../services/settingsService';
import { SchoolProfile } from '../../../types';
import { cn } from '../../../lib/utils';

export function DashboardAppearanceSettings() {
    const { theme, updateTheme } = useAppTheme();
    const [profile, setProfile] = useState<SchoolProfile | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        getSchoolProfile().then(setProfile);
    }, []);

    // Listen to outside clicks to auto-close panel
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const handleUpdateAccentColor = async (color: string) => {
        if (!profile) return;
        
        // 1. Update React theme state
        updateTheme({ primaryColor: color });
        
        // 2. Persist in IndexedDB
        const updated = { ...profile, accentColor: color };
        setProfile(updated);
        await saveSchoolProfile(updated);
        
        // 3. Emit sync event to update all running modules
        window.dispatchEvent(new CustomEvent('app-settings-updated'));
    };

    const handleUpdateRadius = async (radiusType: 'none' | 'small' | 'medium' | 'large' | 'full') => {
        if (!profile) return;
        
        const updated = { ...profile, borderRadius: radiusType };
        setProfile(updated);
        await saveSchoolProfile(updated);
        
        window.dispatchEvent(new CustomEvent('app-settings-updated'));
    };

    const handleUpdateGlassmorphism = async (enable: boolean) => {
        if (!profile) return;
        
        const updated = { ...profile, cardGlassmorphism: enable };
        setProfile(updated);
        await saveSchoolProfile(updated);
        
        window.dispatchEvent(new CustomEvent('app-settings-updated'));
    };

    const handleUpdateFontFamily = async (font: string) => {
        updateTheme({ fontFamily: font });
        window.dispatchEvent(new CustomEvent('app-settings-updated'));
    };

    const handleUpdateFontSize = async (sz: number) => {
        updateTheme({ systemFontSize: sz });
        window.dispatchEvent(new CustomEvent('app-settings-updated'));
    };

    const colors = [
        { name: 'Indigo Aura', color: '#6366f1' },
        { name: 'Emerald Garden', color: '#10b981' },
        { name: 'Rose Petal', color: '#f43f5e' },
        { name: 'Sky Spark', color: '#0ea5e9' },
        { name: 'Violet Magic', color: '#8b5cf6' },
        { name: 'Amber Sunshine', color: '#f59e0b' }
    ];

    const radii: { id: 'none' | 'small' | 'medium' | 'large' | 'full'; label: string }[] = [
        { id: 'none', label: 'Tegas' },
        { id: 'small', label: 'Lunak' },
        { id: 'medium', label: 'Standar' },
        { id: 'large', label: 'Sangat Bulat' },
        { id: 'full', label: 'Melingkar' },
    ];

    const currentAccentColor = profile?.accentColor || theme.primaryColor || '#6366f1';

    return (
        <div className="relative font-sans select-none z-50 inline-block" ref={panelRef}>
            {/* Quick Settings Floating Trigger Button */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 h-10 px-4.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 rounded-xl text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 shadow-xs transition-all active:scale-[0.98] cursor-pointer group"
                id="floating-quick-settings-trigger"
            >
                <Palette size={14} className="text-slate-600 dark:text-slate-400 group-hover:rotate-12 transition-transform" />
                <span>Kostumisasi Tampilan</span>
            </button>

            {/* Side Dropdown/Sheet Panel */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 12, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                        className="absolute right-0 mt-2.5 w-80 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-900 rounded-2xl shadow-xl overflow-hidden p-4 text-left"
                        id="floating-quick-settings-dropdown"
                    >
                        {/* Header Area */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900/60 mb-4.5">
                            <div className="flex items-center gap-2">
                                <Sparkles size={14} className="text-amber-500 animate-pulse" />
                                <span className="text-[11px] font-black uppercase tracking-wider text-slate-900 dark:text-white">Pusat Desain Antarmuka</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="w-6 h-6 rounded-lg bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-250 cursor-pointer"
                            >
                                <X size={12} />
                            </button>
                        </div>

                        {/* Content Scroll Space */}
                        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                            
                            {/* Color Selector */}
                            <div>
                                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-2">1. Pilih Aksen Utama Utama</label>
                                <div className="grid grid-cols-2 gap-1.5">
                                    {colors.map(({ name, color }) => {
                                        const isSelected = currentAccentColor.toLowerCase() === color.toLowerCase();
                                        return (
                                            <button
                                                key={color}
                                                type="button"
                                                onClick={() => handleUpdateAccentColor(color)}
                                                className={cn(
                                                    "flex items-center gap-2 p-1.5 px-2 rounded-xl border text-[9px] font-bold text-left transition-all cursor-pointer relative overflow-hidden",
                                                    isSelected 
                                                        ? "bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-800" 
                                                        : "bg-transparent border-slate-100 dark:border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50/50"
                                                )}
                                            >
                                                <div className="w-3.5 h-3.5 rounded-full border border-black/10 flex items-center justify-center shrink-0" style={{ backgroundColor: color }}>
                                                    {isSelected && <Check size={8} className="text-white drop-shadow-sm font-black" />}
                                                </div>
                                                <span className="truncate">{name}</span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Custom Color picker */}
                                <div className="mt-2.5 flex items-center gap-3 p-2 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-900/60">
                                    <span className="text-[9px] font-bold text-slate-500">Kustom:</span>
                                    <input 
                                        type="color" 
                                        value={currentAccentColor} 
                                        onChange={e => handleUpdateAccentColor(e.target.value)}
                                        className="w-8 h-6 rounded-md overflow-hidden cursor-pointer border border-slate-200 dark:border-slate-800 p-0"
                                    />
                                    <span className="text-[9px] font-mono font-bold text-slate-700 dark:text-slate-300 uppercase leading-none">{currentAccentColor}</span>
                                </div>
                            </div>

                            {/* Border Radius */}
                            <div>
                                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-2">2. Ketajaman Sudut UI</label>
                                <div className="grid grid-cols-3 gap-1">
                                    {radii.map(r => (
                                        <button
                                            key={r.id}
                                            type="button"
                                            onClick={() => handleUpdateRadius(r.id)}
                                            className={cn(
                                                "py-1 rounded-lg text-[9px] font-black uppercase tracking-tight border transition-all cursor-pointer",
                                                (profile?.borderRadius || 'large') === r.id
                                                    ? "bg-indigo-600 border-indigo-700 text-white shadow-xs"
                                                    : "bg-transparent border-slate-100 dark:border-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50/50"
                                            )}
                                        >
                                            {r.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Typography scale */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-400">3. Ukuran Teks Sistem</label>
                                    <span className="text-[10px] font-black text-slate-700 dark:text-slate-300">{theme.systemFontSize}px</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <input 
                                        type="range" min="12" max="22" step="1" 
                                        value={theme.systemFontSize} 
                                        onChange={e => handleUpdateFontSize(parseInt(e.target.value))}
                                        className="flex-1 accent-indigo-600 h-1.5 bg-slate-100 dark:bg-slate-900 rounded-lg cursor-pointer"
                                    />
                                </div>
                            </div>

                            {/* Card Surface Options */}
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-900/60 flex items-center justify-between">
                                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400">Efek Glassmorphism</label>
                                <button
                                    type="button"
                                    onClick={() => handleUpdateGlassmorphism(profile?.cardGlassmorphism !== false)}
                                    className={cn(
                                        "w-9 h-5 rounded-full p-0.5 transition-all outline-hidden cursor-pointer",
                                        profile?.cardGlassmorphism !== false ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-800"
                                    )}
                                    title="Aktifkan efek blur transparan pada box"
                                >
                                    <div className={cn(
                                        "w-4 h-4 rounded-full bg-white transition-all shadow-sm",
                                        profile?.cardGlassmorphism !== false ? "translate-x-4" : "translate-x-0"
                                    )} />
                                </button>
                            </div>

                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
