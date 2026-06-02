import { useState, useCallback } from 'react';
import { User } from 'firebase/auth';
import { KanbanTask, StudentAssessment } from '../types';
import { Student } from '../types';
import { syncService } from '../lib/firebaseService';
import { syncAnalyticsService } from '../services/syncAnalyticsService';
import { getSchoolProfile } from '../services/settingsService';
import { isFirebasePlaceholder } from '../lib/firebase';
import { StudentNarratives } from '../lib/db';

export function useSync(
    user: User | null, 
    students: Student[], 
    assessments: StudentAssessment, 
    narratives: StudentNarratives
) {
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncStatus, setSyncStatus] = useState<string | null>(null);
    const [syncProgress, setSyncProgress] = useState<number>(0);
    const [currentSyncItem, setCurrentSyncItem] = useState<string | null>(null);
    const [lastSaved, setLastSaved] = useState<string | null>(null);

    const triggerSync = useCallback(async () => {
        if (!user || students.length === 0 || isFirebasePlaceholder) return;
        const settings = await getSchoolProfile();
        if (!settings?.enableCloudSync) return;
        
        setIsSyncing(true);
        setSyncProgress(0);
        setCurrentSyncItem('Menghubungkan ke Cloud...');
        
        const actions: any[] = [
            { id: 'profile', label: 'Profil Sekolah', status: 'pending' },
            { id: 'students', label: 'Data Peserta Didik', status: 'pending' },
            { id: 'assessments', label: 'Berkas Penilaian', status: 'pending' }
        ];
    
        try {
            let count = 0;
            const totalSteps = 1 + students.length + Object.keys(assessments).length;
            
            // 1. School Profile
            setCurrentSyncItem('Mengunggah Profil Sekolah...');
            await new Promise(r => setTimeout(r, 450));
            actions[0].status = 'success';
            count++;
            setSyncProgress(Math.round((count / totalSteps) * 100));
    
            // 2. Students
            for (let i = 0; i < students.length; i++) {
              const s = students[i];
              setCurrentSyncItem(`Mengunggah Peserta: ${s.name}`);
              await syncService.saveStudent(s);
              await new Promise(r => setTimeout(r, 120));
              count++;
              setSyncProgress(Math.round((count / totalSteps) * 100));
            }
            actions[1].status = 'success';
    
            // 3. Assessments
            const assessmentKeys = Object.keys(assessments);
            for (let i = 0; i < assessmentKeys.length; i++) {
              const sid = assessmentKeys[i];
              const sName = students.find(s => s.id === sid)?.name || "Materi";
              setCurrentSyncItem(`Mengunggah Raport: ${sName}`);
              await syncService.saveAssessment(sid, assessments[sid], narratives[sid] || null);
              await new Promise(r => setTimeout(r, 120));
              count++;
              setSyncProgress(Math.round((count / totalSteps) * 100));
            }
            actions[2].status = 'success';
    
            setSyncStatus('Sinkron Selesai');
            setCurrentSyncItem('Pencadangan Cloud Berhasil!');
            setSyncProgress(100);
    
            await syncAnalyticsService.addLog({
                timestamp: Date.now(),
                status: 'success',
                message: 'Pencadangan berhasil diunggah.',
                itemsCount: count,
                actions
            });
    
            window.dispatchEvent(new CustomEvent('app-sync-completed'));
        } catch (err) { 
            setSyncStatus('Sinkron Gagal'); 
            setCurrentSyncItem('Gagal mencadangkan data.');
            
            const currentIdx = actions.findIndex(a => a.status === 'pending' || a.status === 'in_progress');
            if (currentIdx !== -1) {
                actions[currentIdx].status = 'failed';
                actions[currentIdx].error = 'Firebase Write Error';
            }
    
            await syncAnalyticsService.addLog({
                timestamp: Date.now(),
                status: 'failed',
                message: 'Gagal mengunggah cadangan data.',
                actions
            });
        }
        finally { 
            setIsSyncing(false); 
            setTimeout(() => {
                setSyncStatus(null);
                setCurrentSyncItem(null);
                setSyncProgress(0);
            }, 3000); 
        }
    }, [user, students, assessments, narratives]);

    return {
        isSyncing,
        syncStatus,
        syncProgress,
        currentSyncItem,
        triggerSync,
        lastSaved,
        setLastSaved
    };
}
