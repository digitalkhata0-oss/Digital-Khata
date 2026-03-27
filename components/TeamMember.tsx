
import React from 'react';

interface TeamMemberProps {
    id?: string;
    name: string;
    imageUrl?: string;
    onClick: () => void;
    isAddButton?: boolean;
}

export const TeamMember: React.FC<TeamMemberProps> = ({ name, imageUrl, onClick, isAddButton }) => {
    if (isAddButton) {
        return (
            <div onClick={onClick} className="flex flex-col items-center gap-2 min-w-[60px] md:min-w-[70px] cursor-pointer group">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-400 bg-gray-50 dark:bg-gray-700 group-hover:border-blue-500 group-hover:text-blue-500 transition-colors">
                    <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                </div>
                <span className="text-[10px] md:text-xs font-bold text-gray-500 group-hover:text-blue-600 transition-colors">{name}</span>
            </div>
        );
    }

    return (
        <div 
            onClick={onClick}
            className="flex flex-col items-center gap-2 min-w-[60px] md:min-w-[70px] cursor-pointer active:opacity-70 transition-opacity group"
        >
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-full p-[2px] bg-gradient-to-tr from-blue-500 to-purple-500 group-hover:shadow-md transition-shadow">
                <img 
                    src={imageUrl} 
                    alt={name} 
                    className="w-full h-full rounded-full object-cover border-2 border-white dark:border-gray-800 bg-white"
                    loading="lazy"
                />
            </div>
            <span className="text-[10px] md:text-xs font-bold text-gray-700 dark:text-gray-300 truncate w-16 md:w-20 text-center">{name.split(' ')[0]}</span>
        </div>
    );
};
