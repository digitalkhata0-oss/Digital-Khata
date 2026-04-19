import React, { useState, useEffect } from 'react';
import EmployeeDashboard from './EmployeeDashboard';
import DepartmentDashboard from './DepartmentDashboard';
import EmployeesPage from './EmployeesPage';
import CategoriesPage from './CategoriesPage';
import AddWorkPage from './AddWorkPage';
import AllRecordsPage from './AllRecordsPage';
import UserProfilePage from './UserProfilePage';
import AddEmployeePage from './AddEmployeePage';
import { useDynamicModules } from '../../hooks/useDynamicModules';
import DynamicModulePage from '../dynamic/DynamicModulePage';

interface EmployeeLayoutProps {
    navigate: (page: string, param?: string) => void;
    initialPage: string;
    employeeId?: string | null; 
}

const EmployeeLayout: React.FC<EmployeeLayoutProps> = ({ navigate, initialPage, employeeId }) => {
    const [activePage, setActivePage] = useState(initialPage);
    const [pageParam, setPageParam] = useState<string | null>(employeeId || null);
    const { modules } = useDynamicModules();

    useEffect(() => {
        setTimeout(() => {
            setActivePage(initialPage);
            setPageParam(employeeId || null);
        }, 0);
    }, [initialPage, employeeId]);

    const handleInternalNavigate = (page: string, param?: string) => {
        setActivePage(page);
        setPageParam(param || null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleBack = () => {
        const isDesignation = ['Upper Man', 'Sole Man', 'Fitting Man'].includes(pageParam || '');
        
        if (activePage === 'user-profile' || activePage === 'add-employee') {
             handleInternalNavigate('employees', undefined); 
        } else if (activePage === 'employees' || activePage === 'add-work' || activePage === 'all-records') {
            if (isDesignation) {
                handleInternalNavigate('department', pageParam || undefined);
            } else {
                handleInternalNavigate('dashboard');
            }
        } else if (activePage === 'department') {
            handleInternalNavigate('dashboard');
        } else {
            handleInternalNavigate('dashboard');
        }
    };

    const renderContent = () => {
        switch (activePage) {
            case 'dashboard':
                return <EmployeeDashboard onNavigate={handleInternalNavigate} />;
            case 'department':
                return <DepartmentDashboard designation={pageParam || 'Upper Man'} onNavigate={handleInternalNavigate} />;
            case 'employees':
                return <EmployeesPage 
                    navigate={handleInternalNavigate} 
                    filterDesignation={pageParam !== 'add-new' ? (pageParam || undefined) : undefined} 
                />;
            case 'add-employee':
                return <AddEmployeePage onSuccess={() => handleInternalNavigate('employees')} />;
            case 'categories':
                return <CategoriesPage />;
            case 'add-work': {
                const isDesignation = ['Upper Man', 'Sole Man', 'Fitting Man'].includes(pageParam || '');
                return <AddWorkPage 
                    onWorkAdded={() => handleInternalNavigate('all-records', isDesignation ? pageParam || undefined : undefined)} 
                    filterDesignation={isDesignation ? pageParam || undefined : undefined}
                    preSelectedEmployeeId={!isDesignation ? (pageParam || undefined) : undefined}
                />;
            }
            case 'all-records': {
                const isDesignation = ['Upper Man', 'Sole Man', 'Fitting Man'].includes(pageParam || '');
                return <AllRecordsPage filterDesignation={isDesignation ? pageParam || undefined : undefined} />;
            }
            case 'user-profile':
                return pageParam ? <UserProfilePage employeeId={pageParam} navigate={handleInternalNavigate} /> : <EmployeesPage navigate={handleInternalNavigate} />;
            default:
                if (activePage.startsWith('dynamic-')) {
                    const moduleId = activePage.replace('dynamic-', '');
                    const module = modules.find(m => m.id === moduleId);
                    if (module && module.allowEmployees) {
                        return <DynamicModulePage module={module} />;
                    }
                }
                return <EmployeeDashboard onNavigate={handleInternalNavigate} />;
        }
    };

    const getPageTitle = (id: string) => {
        const titles: Record<string, string> = {
            'dashboard': 'ড্যাশবোর্ড',
            'department': 'বিভাগ',
            'employees': 'টিম মেম্বার',
            'add-employee': 'নতুন সদস্য',
            'categories': 'ক্যাটাগরি',
            'add-work': 'কাজ যোগ',
            'all-records': 'রিপোর্ট',
            'user-profile': 'প্রোফাইল'
        };
        return titles[id] || id.replace('-', ' ');
    };

    return (
        <div className="w-full relative min-h-screen">
            {/* Sub-Navigation Header - More compact for mobile */}
            {activePage !== 'dashboard' && (
                <div className="sticky top-16 md:top-0 z-30 bg-gray-50/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 py-2.5 px-1 mb-4 transition-all">
                    <div className="flex items-center justify-between max-w-full">
                        <button
                            onClick={handleBack}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 text-[10px] font-black uppercase tracking-wider active:scale-90 transition-transform"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Back
                        </button>
                        
                        <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-[0.2em] bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-full border border-blue-100/50 dark:border-blue-800/50 truncate max-w-[150px]">
                            {getPageTitle(activePage)}
                        </span>
                    </div>
                </div>
            )}

            {/* Content Area */}
            <div className="animate-fadeIn w-full mx-auto pb-24">
                {renderContent()}
            </div>
        </div>
    );
};

export default EmployeeLayout;