
import React from 'react';
import { Employee, IdCardTheme } from '../../../types';

interface IdCardProfileProps {
    employee: Employee;
    theme: IdCardTheme;
}

export const IdCardProfile: React.FC<IdCardProfileProps> = ({ employee, theme }) => {
    // Colors from design
    const goldColor = '#F59E0B';
    const darkColor = '#0B1221';

    return (
        <div 
            className="flex flex-col items-center w-full relative z-30" 
            style={{ 
                marginTop: '-75px', // Pull up into header significantly
            }}
        >
            {/* Image Container */}
            <div className="relative mb-3 flex items-center justify-center">
                {/* Outer White Ring for separation */}
                <div className="w-[142px] h-[142px] rounded-full flex items-center justify-center bg-white shadow-2xl relative z-10">
                    {/* Gold Ring */}
                    <div className="w-[134px] h-[134px] rounded-full flex items-center justify-center border-[4px] relative z-10" style={{ borderColor: goldColor }}>
                        {/* Inner Image */}
                        <div className="w-[118px] h-[118px] rounded-full overflow-hidden bg-gray-200">
                            <img
                                src={employee.imageUrl}
                                alt={employee.name}
                                className="w-full h-full object-cover"
                                crossOrigin="anonymous"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/300x300/e2e8f0/64748b?text=${employee.name.charAt(0)}`;
                                }}
                            />
                        </div>
                    </div>
                </div>
                
                {/* Checkmark Badge */}
                <div className="absolute bottom-1 right-2 w-9 h-9 bg-orange-500 border-[3px] border-white rounded-full shadow-lg flex items-center justify-center z-20 text-white">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
            </div>

            {/* Name & Designation */}
            <div className="w-full px-2 text-center flex flex-col items-center mt-1">
                <h2 
                    className="text-[26px] font-black uppercase tracking-tight text-[#0f172a]"
                    style={{ 
                        fontFamily: "'Roboto', sans-serif", 
                        lineHeight: '1.1',
                        margin: 0,
                    }} 
                >
                    {employee.name}
                </h2>
                
                {/* Short Gold Line */}
                <div className="w-16 h-1.5 rounded-full my-2 bg-yellow-500"></div>

                {/* Designation - Dark Box */}
                <div 
                    className="px-8 py-2 rounded-lg shadow-md mt-1 flex items-center justify-center"
                    style={{ 
                        backgroundColor: darkColor,
                    }} 
                >
                    <span 
                        className="text-sm font-black uppercase tracking-[0.2em]" 
                        style={{ 
                            color: goldColor,
                            lineHeight: '1',
                            display: 'block'
                        }}
                    >
                        {employee.designation || 'EMPLOYEE'}
                    </span>
                </div>
            </div>
        </div>
    );
};
