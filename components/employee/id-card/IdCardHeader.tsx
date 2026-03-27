
import React from 'react';
import { UserData, IdCardTheme } from '../../../types';

interface IdCardHeaderProps {
    userData: UserData | null;
    theme: IdCardTheme;
}

export const IdCardHeader: React.FC<IdCardHeaderProps> = ({ userData, theme }) => {
    const factoryName = userData?.factoryName || 'Digital Khata';
    const logoUrl = userData?.logoUrl;

    // Design specific colors
    const headerBg = '#0B1221'; // Dark Navy Blue
    const accentColor = '#F59E0B'; // Gold

    return (
        <div 
            className="relative w-full h-[180px] shrink-0"
            style={{ 
                backgroundColor: headerBg,
                width: '100%',
                height: '180px',
                flexShrink: 0,
                position: 'relative',
                boxSizing: 'border-box',
                overflow: 'hidden'
            }}
        >
            {/* Top Factory Name Pill */}
            <div className="absolute top-5 left-0 right-0 flex justify-center z-20">
                <div className="bg-[#162032] px-6 py-2 rounded-full border border-slate-700/50 shadow-lg flex items-center justify-center gap-2">
                    {/* Company Logo */}
                    {logoUrl && (
                        <img 
                            src={logoUrl} 
                            alt="Logo" 
                            className="w-5 h-5 object-contain rounded-sm bg-white p-0.5"
                            crossOrigin="anonymous"
                        />
                    )}
                    <h1 
                        className="font-bold text-[10px] tracking-widest font-sans text-center uppercase" 
                        style={{ 
                            margin: 0, 
                            color: accentColor,
                            lineHeight: '1', 
                            whiteSpace: 'nowrap'
                        }}
                    >
                        {factoryName}
                    </h1>
                </div>
            </div>

            <div style={{ 
                position: 'absolute', 
                top: 0, 
                left: 0, 
                width: '100%', 
                height: '100%', 
                padding: '0 24px',
                zIndex: 10, 
                display: 'flex', 
                flexDirection: 'row', 
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '30px' 
            }}>
                {/* Gold Chip Icon (Left) */}
                <div className="w-14 h-10 rounded-md bg-gradient-to-br from-[#FDE68A] to-[#D97706] shadow-lg border border-[#FCD34D] relative overflow-hidden flex items-center justify-center">
                    <div className="absolute w-full h-[1px] bg-yellow-900/20 top-1/3"></div>
                    <div className="absolute w-full h-[1px] bg-yellow-900/20 bottom-1/3"></div>
                    <div className="absolute h-full w-[1px] bg-yellow-900/20 left-1/3"></div>
                    <div className="absolute h-full w-[1px] bg-yellow-900/20 right-1/3"></div>
                    <div className="w-6 h-5 border border-yellow-900/20 rounded-[2px]"></div>
                </div>

                {/* Title */}
                <h2 
                    className="text-xl font-black text-white tracking-[0.2em] font-sans absolute left-0 right-0 text-center uppercase"
                    style={{ 
                        top: '85px',
                        lineHeight: '1',
                        margin: 0,
                        textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                    }}
                >
                    IDENTITY CARD
                </h2>

                {/* Gold Circle/Logo (Right) */}
                <div className="w-10 h-10 rounded-full border-[3px] border-[#F59E0B] flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.3)] bg-[#0B1221]">
                    <div className="w-4 h-4 rounded-full bg-[#F59E0B]"></div>
                </div>
            </div>
        </div>
    );
};
