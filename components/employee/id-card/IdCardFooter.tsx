
import React from 'react';
import { UserData, Employee, IdCardTheme } from '../../../types';
import { IdCardQr } from './IdCardQr';

interface IdCardFooterProps {
    employee: Employee;
    userData: UserData | null;
    theme: IdCardTheme;
}

export const IdCardFooter: React.FC<IdCardFooterProps> = ({ employee, userData, theme }) => {
    const qrValue = employee.loginCode || employee.id || "00000000";

    return (
        <div className="mt-auto w-full flex flex-col bg-transparent relative z-20 pb-4 pt-1">
            <div className="px-6 flex items-end justify-between w-full relative z-10">
                
                {/* Left: QR Code */}
                <div className="bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
                    <IdCardQr value={qrValue} size={70} />
                </div>

                {/* Right: Signatures Area */}
                <div className="flex items-end gap-6 mb-1">
                    
                    {/* Authority Signature */}
                    <div className="flex flex-col items-center">
                        <div className="h-8 flex items-end justify-center mb-1 w-full relative overflow-visible">
                             {/* Placeholder for scanned signature or text name */}
                             <span 
                                className="text-sm font-bold text-center whitespace-nowrap text-[#0f172a]" 
                                style={{ fontFamily: "'Tiro Bangla', serif" }}
                             >
                                {userData?.proprietorName || 'কর্তৃপক্ষ'}
                             </span>
                        </div>
                        <div className="w-24 h-[1.5px] bg-slate-800"></div>
                        <span className="text-[8px] font-black uppercase tracking-widest mt-1 text-slate-500">AUTHORITY</span>
                    </div>

                    {/* Holder Signature */}
                    <div className="flex flex-col items-center">
                        <div className="h-8 flex items-end justify-center mb-1 w-full relative overflow-visible">
                             {employee.signatureUrl ? (
                                <img 
                                    src={employee.signatureUrl} 
                                    alt="Sign" 
                                    style={{ height: '35px', objectFit: 'contain' }} 
                                />
                             ) : (
                                <span 
                                    className="text-sm font-bold text-center whitespace-nowrap text-[#0f172a]"
                                    style={{ fontFamily: "'Tiro Bangla', serif" }}
                                >
                                    {employee.name.split(' ')[0]}
                                </span>
                             )}
                        </div>
                        <div className="w-24 h-[1.5px] bg-slate-800"></div>
                        <span className="text-[8px] font-black uppercase tracking-widest mt-1 text-slate-500">HOLDER</span>
                    </div>
                </div>
            </div>
            
            {/* Bottom Footer Text */}
            <div className="mt-6 text-center">
                <p className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-300">
                    SECURED BY DIGITAL KHATA
                </p>
            </div>
        </div>
    );
};
