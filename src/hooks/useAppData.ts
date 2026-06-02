import { useEffect } from 'react';
import { User } from 'firebase/auth';
import { db, saveAssessments, loadNarrativesLocal, saveNarrativesLocal, saveEvents, saveTasksLocal, StudentNarratives } from '../lib/db';
import { useDataInit } from './useDataInit';
import { useSync } from './useSync';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db as firestoreDb, isFirebasePlaceholder } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firebaseService';
import { Student, StudentAssessment, KanbanTask } from '../types';

export function useAppData(user: User | null) {
  const { 
    students, setStudents, 
    assessments, setAssessments, 
    narratives, setNarratives, 
    events, setEvents, 
    tasks, setTasks, 
    isLoaded, syncStatus 
  } = useDataInit(user);

  const { 
    isSyncing, syncProgress, currentSyncItem, triggerSync, lastSaved, setLastSaved 
  } = useSync(user, students, assessments, narratives);

  // Saving Logic (Auto save to Local)
  useEffect(() => {
    if (!user || !isLoaded) return;
    const save = async () => {
        if (students.length > 0) {
            await db.students.bulkPut(students);
        }
        await Promise.all([
            saveAssessments(assessments), 
            saveNarrativesLocal(narratives), 
            saveEvents(events),
            saveTasksLocal(tasks)
        ]);
        setLastSaved(new Date().toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' }));
    };
    save();
  }, [students, assessments, narratives, events, tasks, user, isLoaded]);

  // Periodic Sync Logic
  useEffect(() => {
    if (!user) return;
    const syncInterval = setInterval(triggerSync, 10 * 60 * 1000); // 10 minutes
    return () => clearInterval(syncInterval);
  }, [triggerSync, user]);

  // Real-time Cloud Synchronization Multi-device Listener
  useEffect(() => {
    if (!user || !isLoaded || isFirebasePlaceholder) return;
    
    const studentsCol = collection(firestoreDb, 'students');
    const studentsQuery = query(studentsCol, where('ownerId', '==', user.uid));
    
    const unsubscribeStudents = onSnapshot(studentsQuery, (snapshot) => {
      if (snapshot.metadata.hasPendingWrites) return;
      
      const cloudStudents: Student[] = [];
      snapshot.forEach(docSnap => {
        cloudStudents.push({ ...docSnap.data() } as Student);
      });
      
      if (cloudStudents.length > 0) {
        setStudents(prevStudents => {
          const prevMax = Math.max(...prevStudents.map(s => s.updatedAt || 0), 0);
          const cloudMax = Math.max(...cloudStudents.map(s => s.updatedAt || 0), 0);
          
          if (cloudMax > prevMax) {
            db.students.bulkPut(cloudStudents).catch(err => console.error("Failed to sync students to local DB", err));
            return cloudStudents;
          }
          return prevStudents;
        });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'students');
    });

    const assessmentsCol = collection(firestoreDb, 'assessments');
    const assessmentsQuery = query(assessmentsCol, where('ownerId', '==', user.uid));
    
    const unsubscribeAssessments = onSnapshot(assessmentsQuery, (snapshot) => {
      if (snapshot.metadata.hasPendingWrites) return;
      
      const cloudAssessmentsSnapshot: any[] = [];
      snapshot.forEach(docSnap => {
        cloudAssessmentsSnapshot.push({ studentId: docSnap.id, ...docSnap.data() });
      });
      
      if (cloudAssessmentsSnapshot.length > 0) {
        setAssessments(prevAssessments => {
          const prevMax = Math.max(...Object.values(prevAssessments).map((sa: any) => (sa as any).updatedAt || 0), 0);
          const cloudMax = Math.max(...cloudAssessmentsSnapshot.map(ca => ca.updatedAt || 0), 0);
          
          if (cloudMax > prevMax) {
            const nextAssess: StudentAssessment = {};
            const nextNarratives: StudentNarratives = {};
            
            cloudAssessmentsSnapshot.forEach(ca => {
              nextAssess[ca.studentId] = ca.scores || {};
              if (ca.narratives) {
                nextNarratives[ca.studentId] = ca.narratives;
              }
            });
            
            saveAssessments(nextAssess).catch(err => console.error(err));
            saveNarrativesLocal(nextNarratives).catch(err => console.error(err));
            setNarratives(nextNarratives);
            return nextAssess;
          }
          return prevAssessments;
        });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'assessments');
    });

    return () => {
      unsubscribeStudents();
      unsubscribeAssessments();
    };
  }, [user, isLoaded]);

  return { 
    students, setStudents, 
    assessments, setAssessments, 
    narratives, setNarratives, 
    events, setEvents,
    tasks, setTasks,
    isLoaded,
    isSyncing,
    syncStatus,
    lastSaved,
    syncProgress,
    currentSyncItem,
    triggerSync
  };
}
