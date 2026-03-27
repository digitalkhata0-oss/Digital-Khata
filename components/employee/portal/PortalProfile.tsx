
import React, { useState } from 'react';
import { Employee, UserData } from '../../../types';
import { DigitalIdCard } from '../DigitalIdCard';
import { useData } from '../../../contexts/DataContext';
import { EmployeeBiometricService } from '../../../services/employeeBiometricService';

interface PortalProfileProps {
    employee: Employee;
    setEmployee: React.Dispatch<React.SetStateAction<Employee | null>>;
    userData: UserData | null;
    isBioSupported: boolean;
}

export const PortalProfile: React.FC<PortalProfileProps> = ({ employee, setEmployee, userData, isBioSupported }) => {
    const { updateEmployee } = useData();
    const [isGeneratingCard, setIsGeneratingCard] = useState(false);
    const [isBioProcessing, setIsBioProcessing] = useState(false);
    const [bioMessage, setBioMessage] = useState<string | null>(null);

    const showBioToast = (msg: string) => {
        setBioMessage(msg);
        setTimeout(() => setBioMessage(null), 3000);
    };

    const handleBioToggle = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const enable = event.target.checked;
        setIsBioProcessing(true);

        try {
            if (enable) {
                const success = await EmployeeBiometricService.register(employee.id, employee.name);
                if (success) {
                    await updateEmployee(employee.id, { biometricEnabled: true });
                    setEmployee(prev => prev ? { ...prev, biometricEnabled: true } : null);
                    showBioToast('ফিঙ্গারপ্রিন্ট লগইন চালু হয়েছে।');
                } else {
                    showBioToast('ফিঙ্গারপ্রিন্ট সেটআপ ব্যর্থ হয়েছে।');
                }
            } else {
                EmployeeBiometricService.disable();
                await updateEmployee(employee.id, { biometricEnabled: false });
                setEmployee(prev => prev ? { ...prev, biometricEnabled: false } : null);
                showBioToast('ফিঙ্গারপ্রিন্ট লগইন বন্ধ করা হয়েছে।');
            }
        } catch (error) {
            console.error(error);
            showBioToast('সমস্যা হয়েছে।');
        } finally {
            setIsBioProcessing(false);
        }
    };

    const handleDownloadIdCard = async (format: 'png' | 'jpeg' | 'pdf') => {
        const element = document.getElementById('portal-export-id-card');
        if (!element) return;

        setIsGeneratingCard(true);
        const originalStyle = element.getAttribute('style') || '';

        try {
            element.style.position = 'fixed';
            element.style.left = '0px';
            element.style.top = '0px';
            element.style.zIndex = '-9999';
            element.style.margin = '0';
            element.style.transform = 'none';
            element.style.visibility = 'visible';

            // @ts-ignore
            const html2canvas = (await import('html2canvas')).default;
            await document.fonts.ready;
            
            const canvas = await html2canvas(element, { 
                scale: 3, 
                useCORS: true, 
                allowTaint: true,
                backgroundColor: '#ffffff',
                width: 360,
                height: 640,
                windowWidth: 360,
                windowHeight: 640,
                logging: false
            });

            if (format === 'pdf') {
                // @ts-ignore
                const { jsPDF } = await import('jspdf');
                const pdf = new jsPDF({
                    orientation: 'portrait',
                    unit: 'mm',
                    format: [95, 170]
                });
                pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 95, 170);
                pdf.save(`${employee?.name}_Digital_ID.pdf`);
            } else {
                const link = document.createElement('a');
                link.download = `${employee?.name}_Digital_ID.${format === 'jpeg' ? 'jpg' : 'png'}`;
                link.href = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? 0.9 : 1.0);
                link.click();
            }
        } catch (e) {
            console.error("ID Card Export Error:", e);
            alert("আইডি কার্ড ডাউনলোড করা যায়নি।");
        } finally {
            element.setAttribute('style', originalStyle);
            setIsGeneratingCard(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Digital ID Card Preview */}
            <div className="flex justify-center">
                <div className="transform scale-90 origin-top">
                    <DigitalIdCard employee={employee} userData={userData} />
                </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3">
                <button onClick={() => handleDownloadIdCard('png')} disabled={isGeneratingCard} className="py-3 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-white rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                    {isGeneratingCard ? '...' : 'PNG ডাউনলোড'}
                </button>
                <button onClick={() => handleDownloadIdCard('pdf')} disabled={isGeneratingCard} className="py-3 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30">
                    {isGeneratingCard ? '...' : 'PDF ডাউনলোড'}
                </button>
            </div>

            {/* Biometric Settings */}
            {isBioSupported && (
                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="font-bold text-sm text-gray-800 dark:text-white">ফিংগারপ্রিন্ট লগইন</h4>
                            <p className="text-[10px] text-gray-500 mt-0.5">পরবর্তীতে কোড ছাড়াই লগইন করুন</p>
                        </div>
                        <div className="relative inline-block w-12 mr-2 align-middle select-none transition duration-200 ease-in">
                            <input 
                                type="checkbox" 
                                name="toggle" 
                                id="bio-toggle" 
                                checked={employee.biometricEnabled || false}
                                onChange={handleBioToggle}
                                disabled={isBioProcessing}
                                className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer"
                                style={{ 
                                    right: employee.biometricEnabled ? '0' : 'auto', 
                                    left: employee.biometricEnabled ? 'auto' : '0',
                                    borderColor: employee.biometricEnabled ? '#2563eb' : '#e5e7eb'
                                }}
                            />
                            <label 
                                htmlFor="bio-toggle" 
                                className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer ${employee.biometricEnabled ? 'bg-blue-600' : 'bg-gray-300'}`}
                            ></label>
                        </div>
                    </div>
                    {bioMessage && <p className="text-center text-xs font-bold text-blue-500 mt-2 animate-pulse">{bioMessage}</p>}
                </div>
            )}
        </div>
    );
};
