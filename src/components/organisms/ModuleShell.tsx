import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppModule } from '../../types';
import { cn } from '../../lib/utils';
import { AlertCircle, Lock, ShieldAlert } from 'lucide-react';
import { usePermissions } from '../../context/PermissionContext';
import { StudentPicker } from './student-manager/StudentPicker';

interface ModuleShellProps {
    activeModule: AppModule;
    moduleProps: any;
    isLoading?: boolean;
    error?: string | null;
}

/**
 * ModuleShell: The second layer of the platform.
 * It provides a standardized environment for any plug-and-play module.
 */
export const ModuleShell: React.FC<ModuleShellProps> = ({ 
    activeModule, 
    moduleProps, 
    isLoading = false,
    error = null 
}) => {
    const Component = activeModule.component;
    const { student, students = [] } = moduleProps;
    const { canAccessModule, userRole } = usePermissions();

    const isAuthorized = canAccessModule(activeModule.id, activeModule.requiredRoles);

    return (
        <div className="flex-1 flex flex-col relative">
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeModule.id}
                    initial={{ opacity: 0, y: 10, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 1.01 }}
                    transition={{ 
                        duration: 0.4, 
                        ease: [0.23, 1, 0.32, 1] 
                    }}
                    className="flex-1 flex flex-col"
                >
                    {isLoading ? (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 bg-slate-100/30 backdrop-blur-md">
                            <motion.div 
                              animate={{ 
                                scale: [1, 1.1, 1],
                                rotate: [0, 180, 360]
                              }}
                              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                              className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-500 rounded-full mb-6"
                            />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Mounting Environment</span>
                        </div>
                    ) : error ? (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 bg-rose-50/30">
                            <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center text-rose-500 mb-6 font-bold shadow-lg shadow-rose-500/10">
                                <AlertCircle size={24} />
                            </div>
                            <h3 className="text-sm font-black text-slate-900 mb-2 uppercase tracking-tighter">Module Error</h3>
                            <p className="text-[10px] text-slate-500 font-bold max-w-xs text-center leading-relaxed">
                                {error}
                            </p>
                        </div>
                    ) : !isAuthorized ? (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 bg-slate-900 relative overflow-hidden group">
                             {/* Retro grid background */}
                             <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#4f4f4f_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
                             
                             <motion.div 
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="relative z-10 flex flex-col items-center"
                             >
                                <div className="w-20 h-20 bg-rose-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-rose-900/50 mb-8 transform group-hover:rotate-12 transition-transform duration-500">
                                    <Lock size={32} />
                                </div>
                                <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Access Restricted</h3>
                                <p className="text-[10px] text-rose-400 font-black uppercase tracking-[0.3em] mb-8">Unauthorized Clearance Level</p>
                                
                                <div className="max-w-xs text-center p-6 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-xl">
                                    <p className="text-xs font-medium text-slate-400 leading-relaxed mb-6">
                                        Your current role <span className="text-white font-black">[{userRole}]</span> does not have the necessary permissions to access the <span className="text-indigo-400 font-black">{activeModule.name}</span> suite.
                                    </p>
                                    <div className="flex items-center justify-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/5">
                                        <ShieldAlert size={12} className="text-rose-500" />
                                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Protocol Deviation 403</span>
                                    </div>
                                </div>
                             </motion.div>
                        </div>
                    ) : activeModule.requiresStudent && !student ? (
                        <StudentPicker 
                            students={students}
                            onSelectStudent={moduleProps.onSelectStudent}
                            getStudentProgress={moduleProps.getStudentProgress}
                            activeModule={activeModule}
                        />
                    ) : (
                        <div className={cn(
                            "flex-1 flex flex-col",
                            activeModule.category === 'core' ? "bg-white" : "bg-slate-50/30"
                        )}>
                            <React.Suspense fallback={
                                <div className="flex-1 flex items-center justify-center">
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Loading Module...</span>
                                </div>
                            }>
                                <Component {...moduleProps} />
                            </React.Suspense>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};
