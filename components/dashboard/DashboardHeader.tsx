
import React from 'react';
import { useData } from '../../contexts/DataContext';
import { useCurrentTime } from '../../hooks/useCurrentTime';
import { Greeting } from './header/Greeting';
import { DateTimeCard } from './header/DateTimeCard';

const DashboardHeader: React.FC = () => {
    const { userData } = useData();
    const currentTime = useCurrentTime();
    
    return (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-gray-800 p-4 md:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
            <Greeting 
                factoryName={userData?.factoryName || ''} 
                hour={currentTime.getHours()} 
            />
            
            <DateTimeCard currentTime={currentTime} />
        </div>
    );
};

export default DashboardHeader;
