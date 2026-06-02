import React from 'react';
import { 
    Users, 
    BookOpen, 
    Wallet, 
    Package, 
    Calendar,
    LayoutDashboard,
    Sparkles, 
    FileText, 
    Eye, 
    Settings2,
    CheckCircle2,
    ShieldCheck,
    ClipboardList,
    Settings,
    User
} from 'lucide-react';
import { AppModule } from '../types';

// Lazy load all modules
const OrganismDashboard = React.lazy(() => import('../components/organisms/OrganismDashboard').then(m => ({ default: m.OrganismDashboard })));
const OrganismStudentPage = React.lazy(() => import('../components/organisms/student-manager/OrganismStudentPage').then(m => ({ default: m.OrganismStudentPage })));
const OrganismAssessmentHub = React.lazy(() => import('../components/organisms/OrganismAssessmentHub').then(m => ({ default: m.OrganismAssessmentHub })));
const OrganismReportGenerator = React.lazy(() => import('../components/organisms/reports/OrganismReportGenerator').then(m => ({ default: m.OrganismReportGenerator })));
const OrganismAppSettings = React.lazy(() => import('../components/organisms/OrganismAppSettings').then(m => ({ default: m.OrganismAppSettings })));
const AttendanceModule = React.lazy(() => import('../components/organisms/attendance/AttendanceModule').then(m => ({ default: m.AttendanceModule })));

const StaffModule = React.lazy(() => import('../components/organisms/admin/StaffModule').then(m => ({ default: m.StaffModule })));
const FinanceModule = React.lazy(() => import('../components/organisms/admin/FinanceModule').then(m => ({ default: m.FinanceModule })));
const InventoryModule = React.lazy(() => import('../components/organisms/admin/InventoryModule').then(m => ({ default: m.InventoryModule })));
const AccessControlModule = React.lazy(() => import('../components/organisms/admin/AccessControlModule').then(m => ({ default: m.AccessControlModule })));
const CalendarModule = React.lazy(() => import('../components/organisms/admin/CalendarModule').then(m => ({ default: m.CalendarModule })));
const KanbanModule = React.lazy(() => import('../components/organisms/KanbanModule').then(m => ({ default: m.KanbanModule })));
const ModuleManager = React.lazy(() => import('../components/organisms/admin/ModuleManager').then(m => ({ default: m.ModuleManager })));
const ProfileModule = React.lazy(() => import('../components/organisms/admin/ProfileModule').then(m => ({ default: m.ProfileModule })));

// Framework for Admin Modules (Placeholders for expansion)
const AdminPlaceholder = ({ title, desc }: { title: string, desc: string }) => (
    <div className="flex-1 flex flex-col items-center justify-center p-12 bg-slate-50">
        <div className="w-16 h-16 bg-white rounded-3xl shadow-xl flex items-center justify-center text-slate-300 mb-6">
            <Settings2 size={32} />
        </div>
        <h2 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-tighter">{title}</h2>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{desc}</p>
        <div className="mt-8 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[9px] font-black uppercase tracking-widest">
            Pengembangan Modul Sedang Berlangsung
        </div>
    </div>
);

export const APP_MODULES: AppModule[] = [
    {
        id: 'dashboard',
        name: 'Dashboard',
        icon: LayoutDashboard,
        category: 'core',
        component: OrganismDashboard,
        showInSidebar: true,
        showInBottomNav: true,
        order: 1
    },
    {
        id: 'students',
        name: 'Daftar Siswa',
        icon: Users,
        category: 'core',
        component: OrganismStudentPage,
        showInSidebar: true,
        showInBottomNav: true,
        requiredRoles: ['MASTER', 'SUPER_USER', 'ADMIN', 'TEACHER'],
        order: 2
    },
    {
        id: 'attendance',
        name: 'Absensi',
        icon: ClipboardList,
        category: 'core',
        component: AttendanceModule,
        showInSidebar: true,
        showInBottomNav: true,
        requiredRoles: ['MASTER', 'SUPER_USER', 'ADMIN', 'TEACHER', 'OPERATOR'],
        order: 2.5
    },
    {
        id: 'staff',
        name: 'Data Guru',
        icon: BookOpen,
        category: 'admin',
        component: StaffModule,
        showInSidebar: true,
        showInBottomNav: false,
        requiredRoles: ['MASTER', 'SUPER_USER', 'ADMIN'],
        order: 3
    },
    {
        id: 'assessment',
        name: 'Isi Nilai',
        icon: FileText,
        category: 'assessment',
        component: OrganismAssessmentHub,
        requiresStudent: true,
        showInSidebar: true,
        showInBottomNav: false,
        requiredRoles: ['MASTER', 'SUPER_USER', 'ADMIN', 'TEACHER'],
        order: 4
    },
    {
        id: 'generator',
        name: 'Narasi AI',
        icon: Sparkles,
        category: 'assessment',
        component: OrganismReportGenerator,
        requiresStudent: true,
        showInSidebar: true,
        showInBottomNav: false,
        requiredRoles: ['MASTER', 'SUPER_USER', 'ADMIN', 'TEACHER'],
        order: 5
    },
    {
        id: 'finance',
        name: 'Keuangan',
        icon: Wallet,
        category: 'admin',
        component: FinanceModule,
        showInSidebar: true,
        showInBottomNav: false,
        requiredRoles: ['MASTER', 'SUPER_USER', 'ADMIN'],
        order: 8
    },
    {
        id: 'inventory',
        name: 'Inventaris',
        icon: Package,
        category: 'admin',
        component: InventoryModule,
        showInSidebar: true,
        showInBottomNav: false,
        requiredRoles: ['MASTER', 'SUPER_USER', 'ADMIN', 'OPERATOR'],
        order: 9
    },
    {
        id: 'access-control',
        name: 'Hak Akses',
        icon: ShieldCheck,
        category: 'admin',
        component: AccessControlModule,
        showInSidebar: true,
        showInBottomNav: true,
        requiredRoles: ['MASTER', 'SUPER_USER'],
        order: 10
    },
    {
        id: 'calendar',
        name: 'Kalender Kerja',
        icon: Calendar,
        category: 'admin',
        component: CalendarModule,
        showInSidebar: true,
        showInBottomNav: true,
        requiredRoles: ['MASTER', 'SUPER_USER', 'ADMIN', 'TEACHER', 'OPERATOR'],
        order: 11
    },
    {
        id: 'kanban',
        name: 'E-Kanban',
        icon: ClipboardList,
        category: 'core',
        component: KanbanModule,
        showInSidebar: true,
        showInBottomNav: false,
        requiredRoles: ['MASTER', 'SUPER_USER', 'ADMIN', 'TEACHER', 'OPERATOR'],
        order: 12
    },
    {
        id: 'settings',
        name: 'Pengaturan App',
        icon: Settings2,
        category: 'utility',
        component: OrganismAppSettings,
        showInSidebar: false,
        showInBottomNav: false,
        requiredRoles: ['MASTER', 'SUPER_USER', 'ADMIN']
    },
    {
        id: 'module-manager',
        name: 'Manajemen Modul',
        icon: Settings,
        category: 'admin',
        component: ModuleManager,
        showInSidebar: true,
        showInBottomNav: false,
        requiredRoles: ['MASTER', 'SUPER_USER'],
        order: 13,
        enabled: true
    },
    {
        id: 'profile',
        name: 'Profil',
        icon: User,
        category: 'core',
        component: ProfileModule,
        showInSidebar: true,
        showInBottomNav: false,
        order: 14
    }
];

export const getModuleById = (id: string) => APP_MODULES.find(m => m.id === id);
export const getSidebarModules = () => APP_MODULES.filter(m => m.showInSidebar).sort((a, b) => (a.order || 0) - (b.order || 0));
