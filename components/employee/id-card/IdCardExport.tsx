
import React from 'react';
import { UserData, Employee } from '../../../types';
import { IdCardHeader } from './IdCardHeader';
import { IdCardProfile } from './IdCardProfile';
import { IdCardInfo } from './IdCardInfo';
import { IdCardFooter } from './IdCardFooter';

interface IdCardExportProps {
    employee: Employee;
    userData: UserData | null;
    elementId: string;
}

export const IdCardExport: React.FC<IdCardExportProps> = ({ employee, userData, elementId }) => {
    const defaultTheme = {
        headerColor: '#1e40af',
        accentColor: '#fbbf24',
        textColor: '#1f2937',
        fontFamily: "'Hind Siliguri', sans-serif"
    };

    const theme = userData?.idCardTheme || defaultTheme;

    return (
        <div
            id={elementId}
            style={{ 
                width: '360px',       
                height: '640px',      
                fontFamily: theme.fontFamily,
                color: theme.textColor,
                backgroundColor: '#ffffff',
                borderRadius: '0', // Sharp corners for export usually better, or rounded if wanted on screen
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                boxSizing: 'border-box',
                border: '1px solid #e5e7eb',
                textAlign: 'center',
                margin: 0,
                padding: 0
            }}
        >
            <style>
                {`@import url('https://fonts.googleapis.com/css2?family=Tiro+Bangla:ital@0;1&family=Oswald:wght@400;500;600;700&display=swap&family=Roboto:wght@400;500;700&display=swap');`}
            </style>

            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
                {/* Header Section */}
                <div style={{ flexShrink: 0 }}>
                    <IdCardHeader userData={userData} theme={theme} />
                </div>
                
                {/* Content */}
                <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <IdCardProfile employee={employee} theme={theme} />
                    <IdCardInfo employee={employee} theme={theme} />
                </div>
                
                {/* Footer */}
                <div style={{ flexShrink: 0 }}>
                    <IdCardFooter employee={employee} userData={userData} theme={theme} />
                </div>
            </div>
        </div>
    );
};
