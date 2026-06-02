import React from 'react';
import { motion } from 'motion/react';
import { 
  Trash2, 
  Calendar,
  Users,
  ChevronRight, 
  ChevronLeft, 
  Lock 
} from 'lucide-react';
import { KanbanTask } from '../../../types';

interface TaskCardProps {
  key?: React.Key;
  task: KanbanTask;
  index: number;
  canMove: boolean;
  onMove: (task: KanbanTask, nextStatus: 'TODO' | 'IN_PROGRESS' | 'DONE') => Promise<void> | void;
  onDelete: (task: KanbanTask) => Promise<void> | void;
}

export function TaskCard({ task, index, canMove, onMove, onDelete }: TaskCardProps) {
  const priorityInfo = (() => {
    switch (task.priority) {
      case 'HIGH':
        return { bg: 'bg-rose-100 border-rose-300', text: 'text-rose-800', label: 'TINGGI' };
      case 'LOW':
        return { bg: 'bg-sky-100 border-sky-300', text: 'text-sky-800', label: 'RENDAH' };
      default:
        return { bg: 'bg-amber-100 border-amber-300', text: 'text-amber-800', label: 'SEDANG' };
    }
  })();

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${d.getDate()}/${d.getMonth()+1} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        delay: Math.min(index * 0.05, 0.4), 
        duration: 0.35, 
        ease: [0.215, 0.610, 0.355, 1.000] 
      }}
      className="bg-white border-2 border-slate-200 hover:border-indigo-400 p-3 rounded-2xl shadow-xs transition-all flex flex-col space-y-2"
    >
      <div className="flex items-center justify-between">
        <span className="text-[8px] font-black tracking-widest uppercase px-2 py-0.5 bg-slate-100 text-slate-800 rounded-md">
          🏷️ {task.category}
        </span>
        <button 
          onClick={() => onDelete(task)}
          className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
          style={{ minHeight: '38px', minWidth: '38px' }}
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="space-y-1">
        <h4 className="text-xs font-black text-slate-900 leading-tight uppercase tracking-tight break-words">{task.title}</h4>
        <p className="text-[11px] text-slate-700 leading-normal line-clamp-3 break-words">{task.description}</p>
      </div>

      <div className="flex flex-wrap gap-1 items-center justify-between pt-1">
        <span className={`text-[8px] font-black uppercase border px-1.5 py-0.5 rounded-md ${priorityInfo.bg} ${priorityInfo.text}`}>
          {priorityInfo.label}
        </span>
        {task.assignedTo && (
          <span className="text-[9px] font-bold text-slate-600 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded-md flex items-center gap-1">
            <Users size={10} className="text-slate-500" />
            PIC: {task.assignedTo}
          </span>
        )}
      </div>

      <div className="h-[1px] bg-slate-100" />

      <div className="flex items-center justify-between text-[9px] text-slate-500 font-bold">
        <div className="flex flex-col">
          <span>Oleh: <span className="text-indigo-700 font-black">{task.createdBy}</span> ({task.creatorRole})</span>
          <span className="flex items-center gap-1 text-[8px] text-slate-400 mt-0.5">
            <Calendar size={8} /> {formatTime(task.createdAt)}
          </span>
        </div>

        <div className="flex items-center gap-1 justify-end">
          {canMove ? (
            <>
              {task.status !== 'TODO' && (
                <button
                  onClick={() => onMove(task, task.status === 'DONE' ? 'IN_PROGRESS' : 'TODO')}
                  title="Pindahkan Mundur"
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 w-7 h-7 rounded-lg flex items-center justify-center border border-slate-300 cursor-pointer active:scale-90 transition-all touch-action"
                  style={{ minHeight: '36px', minWidth: '36px' }}
                >
                  <ChevronLeft size={14} />
                </button>
              )}
              {task.status !== 'DONE' && (
                <button
                  onClick={() => onMove(task, task.status === 'TODO' ? 'IN_PROGRESS' : 'DONE')}
                  title="Pindahkan Maju"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer active:scale-90 transition-all touch-action"
                  style={{ minHeight: '36px', minWidth: '36px' }}
                >
                  <ChevronRight size={14} />
                </button>
              )}
            </>
          ) : (
            <div className="flex items-center gap-0.5 text-slate-400 font-black cursor-not-allowed text-[8px]" title="Akses terkunci">
              <Lock size={9} />
              <span>TERKUNCI</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
