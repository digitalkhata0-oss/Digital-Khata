
import React, { useState } from 'react';

const AdminServiceManager: React.FC = () => {
    const [services, setServices] = useState([
        { id: 'auth', name: 'User Authentication', status: 'online', uptime: '99.9%', description: 'Handle login, register and OTP services.' },
        { id: 'db', name: 'Firestore Database', status: 'online', uptime: '99.9%', description: 'Real-time data synchronization engine.' },
        { id: 'sms', name: 'SMS Gateway', status: 'maintenance', uptime: '85.4%', description: 'Transactional SMS for user verification.' },
        { id: 'backup', name: 'Auto Backup Node', status: 'online', uptime: '98.1%', description: 'Daily backup routine for user data.' },
        { id: 'reg', name: 'New Registration', status: 'online', uptime: '100%', description: 'Allow new users to sign up.' },
        { id: 'api', name: 'Public API', status: 'offline', uptime: '0%', description: 'External developer access point.' },
    ]);

    const toggleStatus = (id: string) => {
        setServices(services.map(s => {
            if (s.id === id) {
                const newStatus = s.status === 'online' ? 'offline' : 'online';
                return { ...s, status: newStatus };
            }
            return s;
        }));
    };

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-[2rem] flex items-center justify-between">
                    <div>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Global Status</p>
                        <p className="text-2xl font-black text-emerald-500">OPERATIONAL</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center animate-pulse">
                        <div className="w-4 h-4 rounded-full bg-emerald-500"></div>
                    </div>
                </div>
                <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-[2rem] flex items-center justify-between">
                    <div>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Active Modules</p>
                        <p className="text-2xl font-black text-white">{services.filter(s => s.status === 'online').length}/{services.length}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 font-bold">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                    </div>
                </div>
                <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-[2rem] flex items-center justify-between">
                    <div>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Maintenance</p>
                        <p className="text-2xl font-black text-yellow-500">{services.filter(s => s.status === 'maintenance').length}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-500 font-bold">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    </div>
                </div>
            </div>

            {/* Service Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {services.map((service) => (
                    <div key={service.id} className="group relative bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 hover:border-slate-700 transition-all overflow-hidden">
                        {/* Hover Glow */}
                        <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-20 transition-all group-hover:opacity-40 rounded-full -mr-10 -mt-10 pointer-events-none ${
                            service.status === 'online' ? 'bg-emerald-500' : 
                            service.status === 'maintenance' ? 'bg-yellow-500' : 'bg-rose-500'
                        }`}></div>

                        <div className="flex justify-between items-start mb-6 relative z-10">
                            <div>
                                <h3 className="text-lg font-black text-white tracking-tight">{service.name}</h3>
                                <p className="text-[10px] text-slate-500 font-mono mt-1">Uptime: {service.uptime}</p>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                                service.status === 'online' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                                service.status === 'maintenance' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 
                                'bg-rose-500/10 text-rose-500 border-rose-500/20'
                            }`}>
                                {service.status}
                            </div>
                        </div>

                        <p className="text-xs text-slate-400 font-medium mb-8 leading-relaxed h-8">
                            {service.description}
                        </p>

                        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
                            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">Control Switch</span>
                            <button 
                                onClick={() => toggleStatus(service.id)}
                                className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 relative ${
                                    service.status === 'online' ? 'bg-emerald-600' : 'bg-slate-700'
                                }`}
                            >
                                <div className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 ${
                                    service.status === 'online' ? 'translate-x-6' : 'translate-x-0'
                                }`}></div>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminServiceManager;
