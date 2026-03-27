
import React from 'react';
import DashboardHeader from './dashboard/DashboardHeader';
import QuickActions from './dashboard/QuickActions';

interface ServiceHubProps {
    navigate: (page: string, param?: string) => void;
}

const ServiceHub: React.FC<ServiceHubProps> = ({ navigate }) => {
    return (
        <div className="space-y-6 pb-24 animate-fadeIn max-w-7xl mx-auto">
            {/* 1. Greeting & Date Header */}
            <DashboardHeader />

            {/* 2. Management Tools (Quick Actions) */}
            <QuickActions navigate={navigate} />
        </div>
    );
};

export default ServiceHub;
