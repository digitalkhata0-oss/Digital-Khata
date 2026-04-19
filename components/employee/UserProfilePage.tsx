
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { generateEmployeeReportPDF } from '../../utils/pdfUtils';
import { printElement } from '../../utils/printUtils';
import { toBengaliNumber } from '../../utils/formatters';
import { EditEmployeeModal } from '../modals/EditEmployeeModal';
import { SignatureModal } from '../modals/SignatureModal';
import { DigitalIdCard } from './DigitalIdCard';
import { IdCardExport } from './id-card/IdCardExport';
import { useLanguage } from '../../contexts/LanguageContext';
import { getEmployeeReportHTML } from '../../utils/reports';
import { ImageService } from '../../services/imageService';
import { Modal } from '../modals/BaseModal';
import { FactoryForm } from '../settings/FactoryForm';

interface UserProfilePageProps {
    employeeId: string;
    navigate: (page: string, param?: string) => void;
}

const UserProfilePage: React.FC<UserProfilePageProps> = ({ employeeId, navigate }) => {
    const { employees, workRecords, userData, deleteEmployee, updateEmployee, loading, updateUserSettings } = useData();
    const { t, language } = useLanguage();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
    const [isIdCardModalOpen, setIsIdCardModalOpen] = useState(false);
    
    // Factory Edit State
    const [isFactoryModalOpen, setIsFactoryModalOpen] = useState(false);
    const [factoryFormData, setFactoryFormData] = useState<any>({});
    const [isUpdatingFactory, setIsUpdatingFactory] = useState(false);
    const [isUploadingLogo, setIsUploadingLogo] = useState(false);
    
    const [isUploading, setIsUploading] = useState(false);
    const [isGeneratingCard, setIsGeneratingCard] = useState(false);
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // Live Preview State
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [previewSignature, setPreviewSignature] = useState<string | null>(null);
    
    // Signature State
    const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
    
    const [filterMode, setFilterMode] = useState<'last7' | 'last15' | 'last30' | 'month' | 'all'>('last30');
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); 

    // Report Date Range State
    const [reportStartDate, setReportStartDate] = useState(() => {
        const d = new Date();
        d.setDate(1); // Default to first day of current month
        return d.toISOString().split('T')[0];
    });
    const [reportEndDate, setReportEndDate] = useState(new Date().toISOString().split('T')[0]);
    
    const employee = employees.find(e => e.id === employeeId);

    // Sync Factory Data
    useEffect(() => {
        if (userData) {
            setFactoryFormData({
                factoryName: userData.factoryName || '',
                proprietorName: userData.proprietorName || '',
                proprietorMobile: userData.proprietorMobile || '',
                slogan: userData.slogan || '',
                address: userData.address || '',
                memoHeaderText: userData.memoHeaderText || 'بِسْمِ اللهِ الرَّحْمٰনِ الرَّহِيْمِ',
                logoUrl: userData.logoUrl || '',
                preferredPaymentMethod: userData.preferredPaymentMethod || 'bkash',
                idCardTheme: userData.idCardTheme
            });
        }
    }, [userData]);

    // Create a display employee object that prefers local previews over stored data
    const displayEmployee = useMemo(() => {
        if (!employee) return null;
        return {
            ...employee,
            imageUrl: previewImage || employee.imageUrl,
            signatureUrl: previewSignature || employee.signatureUrl
        };
    }, [employee, previewImage, previewSignature]);

    const showFitting = employee?.designation !== 'Upper Man';

    const handleSignatureSave = async (blob: Blob) => {
        if (!employee) return;
        
        const localUrl = URL.createObjectURL(blob);
        setPreviewSignature(localUrl);
        setIsSignatureModalOpen(false);

        setIsUploading(true);
        try {
            const file = new File([blob], `sig_${employee.id}.png`, { type: "image/png" });
            const downloadURL = await ImageService.upload(file, `signatures/${employee.id}`);
            await updateEmployee(employee.id, { signatureUrl: downloadURL });
        } catch (error) {
            console.error(error);
            alert('স্বাক্ষর সেভ করা যায়নি। আবার চেষ্টা করুন।');
            setPreviewSignature(null);
        } finally {
            setIsUploading(false);
            setTimeout(() => setPreviewSignature(null), 2000);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !employee) return;

        const localUrl = URL.createObjectURL(file);
        setPreviewImage(localUrl);

        setIsUploading(true);
        try {
            const downloadURL = await ImageService.upload(file, `employees/${employee.id}`);
            await updateEmployee(employee.id, { imageUrl: downloadURL });
        } catch (error) {
            console.error(error); 
            alert('ছবি আপলোড করা যায়নি।');
            setPreviewImage(null);
        } finally {
            setIsUploading(false); 
            if(fileInputRef.current) fileInputRef.current.value = '';
            setTimeout(() => setPreviewImage(null), 2000);
        }
    };

    // Factory Update Handlers
    const handleFactorySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsUpdatingFactory(true);
        try {
            await updateUserSettings(factoryFormData);
            setIsFactoryModalOpen(false);
            // Optional: Success Toast
        } catch (error) {
            console.error("Factory update failed", error);
            alert('আপডেট ব্যর্থ হয়েছে।');
        } finally {
            setIsUpdatingFactory(false);
        }
    };

    const handleFactoryLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !userData) return;
        setIsUploadingLogo(true);
        try {
            const downloadURL = await ImageService.upload(file, `logos/${userData.uid}`);
            setFactoryFormData((prev: any) => ({ ...prev, logoUrl: downloadURL }));
        } catch (error) {
            alert('লোগো আপলোড ব্যর্থ হয়েছে।');
        } finally {
            setIsUploadingLogo(false);
        }
    };

    const handleFactoryLogoRemove = () => {
        setFactoryFormData((prev: any) => ({ ...prev, logoUrl: '' }));
    };

    const allEmpRecords = React.useMemo(() => {
        if (!employee) return [];
        return workRecords
            .filter(r => r.employeeId === employee.id)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }, [workRecords, employee]);

    const currentStatus = React.useMemo(() => {
        let inc = 0, exp = 0, qty = 0, fit = 0;
        for (const rec of allEmpRecords) {
            if (rec.status === 'paid') { inc = 0; exp = 0; qty = 0; fit = 0; } 
            else {
                inc += ((rec.quantity || 0) * (rec.ratePerPair || 0)) + ((rec.fittingQuantity || 0) * (rec.fittingRate || 0));
                exp += (rec.expense || 0);
                qty += (rec.quantity || 0);
                fit += (rec.fittingQuantity || 0);
            }
        }
        return { income: inc, expense: exp, workQty: qty, fittingQty: fit, net: inc - exp };
    }, [allEmpRecords]);

    const historicalData = React.useMemo(() => {
        let opening = { qty: 0, fitting: 0, income: 0, expense: 0 };
        const displayRecords: typeof allEmpRecords = [];
        let startDateStr = "";
        
        const d = new Date();
        d.setHours(0,0,0,0);
        
        if (filterMode === 'last7') {
            d.setDate(d.getDate() - 6);
            startDateStr = d.toISOString().split('T')[0];
        } else if (filterMode === 'last15') {
            d.setDate(d.getDate() - 14);
            startDateStr = d.toISOString().split('T')[0];
        } else if (filterMode === 'last30') {
            d.setDate(d.getDate() - 29);
            startDateStr = d.toISOString().split('T')[0];
        } else if (filterMode === 'month') {
            startDateStr = selectedMonth + "-01";
        }

        for (const rec of allEmpRecords) {
            let isBefore = false;
            if (filterMode === 'all') isBefore = false; 
            else if (filterMode === 'month') {
                if (rec.date < startDateStr) isBefore = true;
                else if (!rec.date.startsWith(selectedMonth)) {
                     if (rec.date > selectedMonth + "-31") continue; 
                }
            } else {
                if (rec.date < startDateStr) isBefore = true;
            }

            if (isBefore) {
                if (rec.status === 'paid') {
                    opening = { qty: 0, fitting: 0, income: 0, expense: 0 };
                } else {
                    const bill = ((rec.quantity || 0) * (rec.ratePerPair || 0)) + ((rec.fittingQuantity || 0) * (rec.fittingRate || 0));
                    opening.qty += (rec.quantity || 0);
                    opening.fitting += (rec.fittingQuantity || 0);
                    opening.income += bill;
                    opening.expense += (rec.expense || 0);
                }
            } else {
                displayRecords.push(rec);
            }
        }
        // Show newest first
        displayRecords.reverse();
        return { opening, displayRecords };
    }, [allEmpRecords, filterMode, selectedMonth]);

    const handleDelete = async () => {
        if (!employee) return;
        if(window.confirm('এই কর্মচারী ও তার সকল কাজের হিসাব ডিলিট করতে চান?')) {
            await deleteEmployee(employee.id);
            navigate('employees');
        }
    };

    const handleDownloadIdCard = async (format: 'png' | 'jpeg' | 'pdf') => {
        const elementId = 'export-id-card-element';
        const element = document.getElementById(elementId);
        
        if (!element) {
            alert("কার্ড জেনারেট হচ্ছে... আবার চেষ্টা করুন।");
            return;
        }

        setIsGeneratingCard(true);

        try {
            await document.fonts.ready;
            const images = element.getElementsByTagName('img');
            await Promise.all(Array.from(images).map(img => {
                if (img.complete) return Promise.resolve();
                return new Promise(resolve => { img.onload = resolve; img.onerror = resolve; });
            }));

            const html2canvas = (await import('html2canvas')).default;
            if (html2canvas) {
                const canvas = await html2canvas(element, { 
                    scale: 3, 
                    useCORS: true, 
                    allowTaint: true,
                    backgroundColor: '#ffffff',
                    logging: false,
                    width: 360,
                    height: 640,
                    windowWidth: 360,
                    windowHeight: 640,
                    x: 0, y: 0, scrollX: 0, scrollY: 0
                });
                
                if (format === 'pdf') {
                    const { jsPDF } = await import('jspdf');
                    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [95, 170] });
                    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 95, 170);
                    pdf.save(`${employee?.name}_Digital_ID.pdf`);
                } else {
                    const link = document.createElement('a');
                    link.download = `${employee?.name}_Digital_ID.${format === 'jpeg' ? 'jpg' : 'png'}`;
                    link.href = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? 0.9 : 1.0);
                    link.click();
                }
            }
        } catch (e) {
            console.error("ID Card Export Error:", e);
            alert("আইডি কার্ড ডাউনলোড করা যায়নি।");
        } finally {
            setIsGeneratingCard(false);
        }
    };

    const handlePrintIdCard = () => {
        if (!displayEmployee) return;
        printElement('id-card-print-wrapper', `${displayEmployee.name}_ID_Card`);
    };

    const handleGenerateReport = async () => {
        if (!employee || !userData) return;
        setIsGeneratingReport(true);
        
        try {
            // 1. Filter Records
            const start = new Date(reportStartDate);
            const end = new Date(reportEndDate);
            end.setHours(23, 59, 59, 999);

            const recordsInRange = allEmpRecords.filter(r => {
                const d = new Date(r.date);
                return d >= start && d <= end;
            });

            // 2. Calculate Opening Balance (Everything before Start Date)
            let openingBalance = { qty: 0, fitting: 0, income: 0, expense: 0 };
            
            allEmpRecords.forEach(r => {
                const d = new Date(r.date);
                if (d < start) {
                     // Check if reset logic (Paid status) should apply. 
                     if (r.status === 'paid') {
                         openingBalance = { qty: 0, fitting: 0, income: 0, expense: 0 };
                     } else {
                         const bill = ((r.quantity || 0) * (r.ratePerPair || 0)) + ((r.fittingQuantity || 0) * (r.fittingRate || 0));
                         openingBalance.qty += (r.quantity || 0);
                         openingBalance.fitting += (r.fittingQuantity || 0);
                         openingBalance.income += bill;
                         openingBalance.expense += (r.expense || 0);
                     }
                }
            });

            // 3. Generate HTML
            const html = getEmployeeReportHTML(
                employee, 
                recordsInRange, 
                userData, 
                language, 
                t, 
                openingBalance
            );
            
            // 4. Generate PDF
            const container = document.getElementById('pdf-content-template');
            if (container) {
                container.innerHTML = html;
                await generateEmployeeReportPDF(employee);
                container.innerHTML = '';
                setIsPdfModalOpen(false);
            }
        } catch (e) {
            console.error(e);
            alert("রিপোর্ট তৈরি করা যায়নি।");
        } finally {
            setIsGeneratingReport(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!employee || !displayEmployee) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <svg className="w-12 h-12 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                <p>কোন তথ্য পাওয়া যায়নি</p>
                <button onClick={() => navigate('employees')} className="mt-4 px-4 py-2 bg-blue-100 text-blue-600 rounded-lg text-sm font-bold">ফিরে যান</button>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-24 max-w-7xl mx-auto animate-fadeIn">
            {/* Hidden Export Component */}
            <div style={{ position: 'fixed', left: '-5000px', top: '0', zIndex: -100, pointerEvents: 'none' }}>
                <div id="id-card-print-wrapper">
                    <IdCardExport elementId="export-id-card-element" employee={displayEmployee} userData={userData} />
                </div>
            </div>

            {/* Profile Header Card */}
            <div className="relative bg-white dark:bg-gray-800 rounded-[2rem] md:rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden mx-2 md:mx-0">
                {/* Cover Photo / Gradient */}
                <div className="h-24 md:h-32 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 relative">
                    <div className="absolute inset-0 bg-white/5 opacity-30 pattern-grid-lg"></div>
                    
                    {/* Action Buttons on Cover */}
                    <div className="absolute top-2 right-2 md:top-4 md:right-4 flex gap-1.5 md:gap-2">
                        <button onClick={() => setIsIdCardModalOpen(true)} className="bg-white/20 hover:bg-white/30 text-white backdrop-blur-md px-2.5 py-1.5 md:px-4 md:py-2 rounded-lg md:rounded-xl text-[10px] md:text-xs font-bold transition-all flex items-center gap-1 md:gap-2">
                            <svg className="w-3 h-3 md:w-4 md:h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg>
                            <span>আইডি কার্ড</span>
                        </button>
                        <button onClick={() => setIsPdfModalOpen(true)} className="bg-white/20 hover:bg-white/30 text-white backdrop-blur-md px-2.5 py-1.5 md:px-4 md:py-2 rounded-lg md:rounded-xl text-[10px] md:text-xs font-bold transition-all flex items-center gap-1 md:gap-2">
                            <svg className="w-3 h-3 md:w-4 md:h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            <span>কাজের রিপোর্ট</span>
                        </button>
                        <button onClick={() => setIsEditModalOpen(true)} className="bg-white/20 hover:bg-white/30 text-white backdrop-blur-md px-2.5 py-1.5 md:px-4 md:py-2 rounded-lg md:rounded-xl text-[10px] md:text-xs font-bold transition-all">
                            এডিট
                        </button>
                        <button onClick={handleDelete} className="bg-red-500/80 hover:bg-red-600 text-white backdrop-blur-md px-2 py-1.5 md:px-3 md:py-2 rounded-lg md:rounded-xl text-[10px] md:text-xs font-bold transition-all">
                            <svg className="w-3 h-3 md:w-4 md:h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                    </div>
                </div>

                {/* Profile Info */}
                <div className="px-4 md:px-8 pb-6 md:pb-8 flex flex-col md:flex-row items-center md:items-end gap-4 md:gap-6 -mt-10 md:-mt-12">
                    {/* Avatar with Upload Overlay */}
                    <div className="relative group">
                        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full p-1 bg-white dark:bg-gray-800 shadow-xl">
                            <img 
                                src={displayEmployee.imageUrl} 
                                alt={displayEmployee.name} 
                                className="w-full h-full rounded-full object-cover bg-gray-100"
                            />
                        </div>
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            className="absolute bottom-1 right-1 md:bottom-2 md:right-2 p-1.5 md:p-2 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
                            title="Change Photo"
                        >
                            {isUploading ? <div className="w-3 h-3 md:w-4 md:h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                    </div>

                    <div className="flex-1 text-center md:text-left space-y-1">
                        <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white">{displayEmployee.name}</h1>
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 md:gap-3 text-xs md:text-sm font-medium text-gray-500 dark:text-gray-400">
                            <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 md:px-3 md:py-1 rounded-lg border border-blue-100 dark:border-blue-800">
                                {displayEmployee.designation}
                            </span>
                            {displayEmployee.mobile && (
                                <span className="flex items-center gap-1">
                                    <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                    {displayEmployee.mobile}
                                </span>
                            )}
                            {displayEmployee.loginCode && (
                                <span className="flex items-center gap-1 font-mono bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-[10px] md:text-xs">
                                    ID: {displayEmployee.loginCode}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats Grid - High Priority Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 px-2 md:px-0">
                <div className="bg-white dark:bg-gray-800 p-3 md:p-4 rounded-2xl shadow-sm border border-emerald-100 dark:border-emerald-800/30 flex flex-col items-center justify-center text-center">
                    <p className="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">মোট আয়</p>
                    <p className="text-lg md:text-2xl font-black text-emerald-600 dark:text-emerald-400">
                        ৳{toBengaliNumber(currentStatus.income.toFixed(0))}
                    </p>
                </div>
                
                <div className={`p-3 md:p-4 rounded-2xl shadow-sm border flex flex-col items-center justify-center text-center ${
                    currentStatus.net >= 0 
                    ? 'bg-white dark:bg-gray-800 border-blue-100 dark:border-blue-800/30' 
                    : 'bg-white dark:bg-gray-800 border-red-100 dark:border-red-800/30'
                }`}>
                    <p className={`text-[10px] md:text-xs font-bold uppercase tracking-widest mb-1 ${currentStatus.net >= 0 ? 'text-blue-500' : 'text-red-500'}`}>
                        {currentStatus.net >= 0 ? 'বর্তমান পাওনা' : 'বর্তমান দেনা'}
                    </p>
                    <p className={`text-lg md:text-2xl font-black ${currentStatus.net >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-red-600 dark:text-red-400'}`}>
                        ৳{toBengaliNumber(Math.abs(currentStatus.net).toFixed(0))}
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 p-3 md:p-4 rounded-2xl shadow-sm border border-purple-100 dark:border-purple-800/30 flex flex-col items-center justify-center text-center">
                    <p className="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">মোট কাজ</p>
                    <p className="text-lg md:text-2xl font-black text-purple-600 dark:text-purple-400">
                        {toBengaliNumber(currentStatus.workQty)}
                    </p>
                </div>

                {showFitting && (
                    <div className="bg-white dark:bg-gray-800 p-3 md:p-4 rounded-2xl shadow-sm border border-orange-100 dark:border-orange-800/30 flex flex-col items-center justify-center text-center">
                        <p className="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">মোট ফিটিং</p>
                        <p className="text-lg md:text-2xl font-black text-orange-600 dark:text-orange-400">
                            {toBengaliNumber(currentStatus.fittingQty)}
                        </p>
                    </div>
                )}
            </div>

            <div className="px-2 md:px-0">
                {/* History */}
                <div className="bg-white dark:bg-gray-800 rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden min-h-[600px] flex flex-col">
                        <div className="p-4 md:p-6 border-b border-gray-100 dark:border-gray-700 flex flex-wrap justify-between items-center gap-4 bg-gray-50/50 dark:bg-gray-900/20">
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
                                কাজের ইতিহাস
                            </h3>
                            <div className="flex items-center gap-2 bg-white dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-600 w-full sm:w-auto">
                                <select 
                                    value={filterMode} 
                                    onChange={(e) => setFilterMode(e.target.value as any)}
                                    className="bg-transparent text-sm font-bold text-gray-600 dark:text-gray-300 outline-none px-3 py-1 cursor-pointer w-full sm:w-auto"
                                >
                                    <option value="last30">গত ৩০ দিন</option>
                                    <option value="last7">গত ৭ দিন</option>
                                    <option value="month">মাসিক</option>
                                    <option value="all">সব</option>
                                </select>
                                {filterMode === 'month' && (
                                    <input 
                                        type="month" 
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(e.target.value)}
                                        className="bg-gray-100 dark:bg-gray-700 rounded-lg text-xs px-2 py-1 outline-none border-none w-full sm:w-auto"
                                    />
                                )}
                            </div>
                        </div>

                        <div className="flex-1 overflow-x-auto">
                            <table className="w-full text-xs md:text-sm text-left">
                                <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider sticky top-0 z-10">
                                    <tr>
                                        <th className="py-3 px-4 md:py-4 md:px-6 whitespace-nowrap">তারিখ</th>
                                        <th className="py-3 px-4 md:py-4 md:px-6">বিবরণ</th>
                                        <th className="py-3 px-4 md:py-4 md:px-6 text-center">পরিমাণ</th>
                                        <th className="py-3 px-4 md:py-4 md:px-6 text-right">খরচ</th>
                                        <th className="py-3 px-4 md:py-4 md:px-6 text-right">মোট</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                                    {historicalData.displayRecords.length > 0 ? historicalData.displayRecords.map((rec) => {
                                        const workTotal = ((rec.quantity||0)*(rec.ratePerPair||0)) + ((rec.fittingQuantity||0)*(rec.fittingRate||0));
                                        
                                        return (
                                            <tr key={rec.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors group">
                                                <td className="py-3 px-4 md:py-4 md:px-6 text-gray-600 dark:text-gray-400 font-mono font-medium whitespace-nowrap">
                                                    {toBengaliNumber(new Date(rec.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' }))}
                                                </td>
                                                <td className="py-3 px-4 md:py-4 md:px-6">
                                                    <p className="font-bold text-gray-800 dark:text-gray-200">{rec.workCategoryName}</p>
                                                </td>
                                                <td className="py-3 px-4 md:py-4 md:px-6 text-center">
                                                    <div className="inline-flex flex-col items-center">
                                                        <span className="font-bold text-gray-700 dark:text-gray-300">{toBengaliNumber(rec.quantity || 0)}</span>
                                                        {rec.fittingQuantity > 0 && <span className="text-[10px] text-gray-400">ফিটিং: {toBengaliNumber(rec.fittingQuantity)}</span>}
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 md:py-4 md:px-6 text-right text-red-500 font-bold">
                                                    {rec.expense > 0 ? toBengaliNumber(rec.expense) : '-'}
                                                </td>
                                                <td className="py-3 px-4 md:py-4 md:px-6 text-right">
                                                    <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm md:text-base">
                                                        {toBengaliNumber(workTotal.toFixed(0))}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    }) : (
                                        <tr>
                                            <td colSpan={5} className="py-20 text-center text-gray-400">
                                                <div className="flex flex-col items-center justify-center">
                                                    <svg className="w-12 h-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002 2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                                                    <p>কোন রেকর্ড পাওয়া যায়নি</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
            </div>

            {/* Modals */}
            {isIdCardModalOpen && (
                <Modal title="আইডি কার্ড" onClose={() => setIsIdCardModalOpen(false)}>
                    <div className="space-y-6">
                        <div className="flex justify-end gap-2 mb-4">
                            <button 
                                onClick={() => setIsFactoryModalOpen(true)}
                                className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 text-xs font-bold flex items-center gap-1"
                                title="ফ্যাক্টরি তথ্য এডিট"
                            >
                                🏭 ফ্যাক্টরি
                            </button>
                            <button 
                                onClick={() => setIsSignatureModalOpen(true)} 
                                className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-xs font-bold flex items-center gap-1"
                                title="স্বাক্ষর দিন"
                            >
                                ✍️ স্বাক্ষর
                            </button>
                        </div>
                        
                        <div className="flex justify-center mb-6">
                            <div className="transform scale-90 sm:scale-100 transition-transform origin-top">
                                <DigitalIdCard employee={displayEmployee} userData={userData} qrId="profile-card-preview" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button onClick={() => handleDownloadIdCard('png')} disabled={isGeneratingCard || isUploading} className="py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-[10px] md:text-xs uppercase tracking-wider hover:bg-gray-200 transition-colors">
                                PNG ডাউনলোড
                            </button>
                            <button onClick={() => handleDownloadIdCard('pdf')} disabled={isGeneratingCard || isUploading} className="py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-[10px] md:text-xs uppercase tracking-wider hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20">
                                PDF ডাউনলোড
                            </button>
                            <button onClick={handlePrintIdCard} className="col-span-2 py-2.5 bg-gray-800 text-white rounded-xl font-bold text-[10px] md:text-xs uppercase tracking-wider hover:bg-gray-900 transition-colors shadow-lg">
                                প্রিন্ট করুন
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            <SignatureModal 
                isOpen={isSignatureModalOpen} 
                onClose={() => setIsSignatureModalOpen(false)} 
                onSave={handleSignatureSave} 
                isSaving={isUploading}
            />

            {isEditModalOpen && employee && <EditEmployeeModal employee={employee} onClose={() => setIsEditModalOpen(false)} />}

            {/* Factory Edit Modal */}
            {isFactoryModalOpen && (
                <Modal title="ফ্যাক্টরি সেটিংস" onClose={() => setIsFactoryModalOpen(false)}>
                    <FactoryForm 
                        formData={factoryFormData}
                        setFormData={setFactoryFormData}
                        onSubmit={handleFactorySubmit}
                        isUpdating={isUpdatingFactory}
                        isUploading={isUploadingLogo}
                        onLogoUpload={handleFactoryLogoUpload}
                        onRemoveLogo={handleFactoryLogoRemove}
                    />
                </Modal>
            )}

            {/* Report Date Range Modal */}
            {isPdfModalOpen && (
                <Modal title="রিপোর্ট ডাউনলোড করুন" onClose={() => setIsPdfModalOpen(false)}>
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-500 mb-1 block">শুরুর তারিখ</label>
                                <input 
                                    type="date" 
                                    value={reportStartDate} 
                                    onChange={(e) => setReportStartDate(e.target.value)} 
                                    className="w-full p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-bold dark:text-white"
                                />
                            </div>
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-500 mb-1 block">শেষ তারিখ</label>
                                <input 
                                    type="date" 
                                    value={reportEndDate} 
                                    onChange={(e) => setReportEndDate(e.target.value)} 
                                    className="w-full p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-bold dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 flex-wrap">
                            <button 
                                onClick={() => {
                                    const d = new Date();
                                    const firstDay = new Date(d.getFullYear(), d.getMonth(), 1);
                                    setReportStartDate(firstDay.toISOString().split('T')[0]);
                                    setReportEndDate(d.toISOString().split('T')[0]);
                                }} 
                                className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold border border-blue-100 hover:bg-blue-100 transition-colors"
                            >
                                চলতি মাস
                            </button>
                            <button 
                                onClick={() => {
                                    const d = new Date();
                                    const firstDay = new Date(d.getFullYear(), d.getMonth() - 1, 1);
                                    const lastDay = new Date(d.getFullYear(), d.getMonth(), 0);
                                    setReportStartDate(firstDay.toISOString().split('T')[0]);
                                    setReportEndDate(lastDay.toISOString().split('T')[0]);
                                }} 
                                className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold border border-gray-200 hover:bg-gray-200 transition-colors"
                            >
                                গত মাস
                            </button>
                            <button 
                                onClick={() => {
                                    setReportStartDate('2023-01-01');
                                    setReportEndDate(new Date().toISOString().split('T')[0]);
                                }} 
                                className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold border border-gray-200 hover:bg-gray-200 transition-colors"
                            >
                                সব
                            </button>
                        </div>

                        <button 
                            onClick={handleGenerateReport}
                            disabled={isGeneratingReport}
                            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 mt-4 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isGeneratingReport ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    তৈরি হচ্ছে...
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                    PDF ডাউনলোড
                                </>
                            )}
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default UserProfilePage;
