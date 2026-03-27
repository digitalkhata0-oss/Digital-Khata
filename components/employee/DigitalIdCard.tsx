
import React from 'react';
import { UserData, Employee } from '../../types';
import { IdCardHeader } from './id-card/IdCardHeader';
import { IdCardProfile } from './id-card/IdCardProfile';
import { IdCardInfo } from './id-card/IdCardInfo';
import { IdCardFooter } from './id-card/IdCardFooter';

interface DigitalIdCardProps {
    employee: Employee;
    userData: UserData | null;
    qrId?: string;
    className?: string;
}

export const DigitalIdCard: React.FC<DigitalIdCardProps> = ({ employee, userData, qrId, className }) => {
    const theme = userData?.idCardTheme || {
        headerColor: '#0f172a',
        accentColor: '#f59e0b',
        textColor: '#1f2937',
        fontFamily: "'Hind Siliguri', sans-serif"
    };

    return (
        <div
            id={qrId || "digital-id-card-wrapper"}
            className={`relative mx-auto w-full max-w-[320px] bg-white rounded-[30px] shadow-2xl overflow-hidden flex flex-col font-sans select-none border border-gray-200 ${className || ''}`}
            style={{ 
                fontFamily: theme.fontFamily, 
                color: theme.textColor,
                aspectRatio: '9/16',
            }}
        >
            <style>
                {`@import url('https://fonts.googleapis.com/css2?family=Tiro+Bangla:ital@0;1&family=Oswald:wght@400;500;600;700&display=swap&family=Roboto:wght@400;500;700;900&display=swap');`}
            </style>

            {/* Background Pattern */}
            <div className="absolute inset-0 z-0 opacity-[0.03]" 
                style={{ 
                    backgroundImage: `radial-gradient(#000 1px, transparent 1px)`, 
                    backgroundSize: '20px 20px' 
                }}
            ></div>
            
            {/* Plus Pattern Overlay */}
            <div className="absolute inset-0 z-0 opacity-[0.05] pointer-events-none"
                 style={{
                     backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M9 0h2v9h9v2h-9v9H9v-9H0V9h9V0z' fill='%23000000' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
                     backgroundSize: '40px 40px',
                     backgroundPosition: 'center'
                 }}
            ></div>

            <div className="w-full h-full flex flex-col relative z-10 bg-transparent">
                <IdCardHeader userData={userData} theme={theme} />
                <IdCardProfile employee={employee} theme={theme} />
                <div className="flex-grow w-full flex flex-col">
                    <IdCardInfo employee={employee} theme={theme} />
                    <IdCardFooter employee={employee} userData={userData} theme={theme} />
                </div>
            </div>
        </div>
    );
};
