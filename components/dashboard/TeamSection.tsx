
import React from 'react';
import { useData } from '../../contexts/DataContext';
import { TeamMember } from '../TeamMember';
import { toBengaliNumber } from '../../utils/formatters';

interface TeamSectionProps {
    navigate: (page: string, param?: string) => void;
}

const TeamSection: React.FC<TeamSectionProps> = ({ navigate }) => {
    const { employees } = useData();

    return (
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 h-full flex flex-col">
            <div className="flex justify-between items-center mb-5 px-1">
                <div className="flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
                    <h2 className="text-lg font-bold text-gray-800 dark:text-white">টিম ({toBengaliNumber(employees.length)})</h2>
                </div>
                <button onClick={() => navigate('employee-management')} className="text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-xl hover:bg-blue-100 transition-colors">সব দেখুন</button>
            </div>

            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 flex-grow items-center">
                <TeamMember 
                    name="নতুন" 
                    onClick={() => navigate('employee-management', 'add-new')} 
                    isAddButton={true} 
                />
                {employees.length > 0 ? employees.slice(0, 10).map(emp => (
                    <TeamMember
                        key={emp.id}
                        name={emp.name}
                        imageUrl={emp.imageUrl}
                        onClick={() => navigate('employee-profile', emp.id)}
                    />
                )) : (
                    <div className="w-full text-center py-4 text-gray-400 text-xs border-2 border-dashed border-gray-100 dark:border-gray-700 rounded-xl">
                        কোন মেম্বার নেই
                    </div>
                )}
            </div>
        </div>
    );
};

export default TeamSection;
