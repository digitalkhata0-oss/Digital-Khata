
import React from 'react';
import { Employee, IdCardTheme } from '../../../types';
import { toBengaliNumber } from '../../../utils/formatters';

interface IdCardInfoProps {
    employee: Employee;
    theme: IdCardTheme;
}

export const IdCardInfo: React.FC<IdCardInfoProps> = ({ employee, theme }) => {
    const idNo = employee.loginCode || employee.id.slice(0, 8).toUpperCase();
    const issuedYear = "2026"; 

    const InfoRow = ({ label, value, isStatus }: { label: string, value: string, isStatus?: boolean }) => (
        <div className="flex items-center justify-between w-full h-9">
            <div className="flex items-center gap-3 shrink-0">
                <div className="w-2.5 h-2.5 rounded-full bg-gray-300"></div>
                <span className="text-[11px] font-black text-gray-400 uppercase tracking-[0.15em]">{label}</span>
            </div>
            
            {/* Dotted Line Spacer */}
            <div className="flex-grow mx-3 border-b-2 border-dotted border-gray-200 relative top-[1px]"></div>
            
            <div className="shrink-0">
                {isStatus ? (
                    <span className="px-4 py-1 rounded bg-[#DCFCE7] text-[#16A34A] text-[11px] font-black uppercase tracking-widest border border-[#bbf7d0]">
                        {value}
                    </span>
                ) : (
                    <span className="text-xl font-black text-gray-800 tracking-widest font-mono">
                        {value}
                    </span>
                )}
            </div>
        </div>
    );

    return (
        <div className="w-full px-5 mt-6 mb-2">
            <div className="bg-white rounded-[20px] border border-gray-100 p-6 w-full shadow-sm">
                <div className="flex flex-col gap-2">
                    <InfoRow label="ID NO" value={idNo} />
                    <InfoRow label="ISSUED" value={issuedYear} />
                    <InfoRow label="STATUS" value="ACTIVE" isStatus={true} />
                </div>
            </div>
        </div>
    );
};
