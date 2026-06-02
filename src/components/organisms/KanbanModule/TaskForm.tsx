import React from 'react';
import { KanbanTask } from '../../../types';

interface TaskFormProps {
  isAddOpen: boolean;
  setIsAddOpen: (open: boolean) => void;
  handleCreateTask: (e: React.FormEvent) => Promise<void>;
  newTitle: string;
  setNewTitle: (title: string) => void;
  newDescription: string;
  setNewDescription: (desc: string) => void;
  newPriority: 'LOW' | 'MEDIUM' | 'HIGH';
  setNewPriority: (priority: 'LOW' | 'MEDIUM' | 'HIGH') => void;
  newCategory: string;
  setNewCategory: (cat: string) => void;
  newAssignedTo: string;
  setNewAssignedTo: (assigned: string) => void;
  formSubmitting: boolean;
  categories: string[];
}

export function TaskForm({
  isAddOpen,
  setIsAddOpen,
  handleCreateTask,
  newTitle,
  setNewTitle,
  newDescription,
  setNewDescription,
  newPriority,
  setNewPriority,
  newCategory,
  setNewCategory,
  newAssignedTo,
  setNewAssignedTo,
  formSubmitting,
  categories
}: TaskFormProps) {
  if (!isAddOpen) return null;

  return (
    <div id="modal-add-task-outer" className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white border-2 border-indigo-200 rounded-3xl max-w-md w-full p-5 space-y-3 shadow-2xl relative">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">📝 Tambah Tugas E-Kanban</h3>
          <button 
            onClick={() => setIsAddOpen(false)}
            className="text-slate-400 hover:text-slate-700 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-black"
            style={{ minHeight: '44px', minWidth: '44px' }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleCreateTask} className="space-y-3">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Judul Aktivitas *</label>
            <input
              type="text"
              required
              placeholder="Contoh: Cetak Raport Semester Genap"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              style={{ minHeight: '44px' }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Deskripsi Lengkap *</label>
            <textarea
              required
              rows={3}
              placeholder="Deskripsikan detail langkah pengerjaan..."
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Prioritas</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as any)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
                style={{ minHeight: '44px' }}
              >
                <option value="LOW">🔹 RENDAH (LOW)</option>
                <option value="MEDIUM">🔸 SEDANG (MEDIUM)</option>
                <option value="HIGH">❗ TINGGI (HIGH)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Kategori</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
                style={{ minHeight: '44px' }}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Penanggung Jawab (Optional)</label>
            <input
              type="text"
              placeholder="Contoh: Guru Kelas B1"
              value={newAssignedTo}
              onChange={(e) => setNewAssignedTo(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              style={{ minHeight: '44px' }}
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
              style={{ minHeight: '44px' }}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={formSubmitting}
              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all disabled:opacity-50"
              style={{ minHeight: '44px' }}
            >
              {formSubmitting ? 'Menyimpan...' : 'Simpan Tugas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
