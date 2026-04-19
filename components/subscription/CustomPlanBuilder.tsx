import React, { useState, useMemo } from 'react';
import { useAppSettings } from '../../hooks/useAppSettings';
import { useDynamicModules } from '../../hooks/useDynamicModules';
import * as Icons from 'lucide-react';

interface CustomPlanBuilderProps {
    onSelectPlan: (planDetails: any) => void;
}

const CustomPlanBuilder: React.FC<CustomPlanBuilderProps> = ({ onSelectPlan }) => {
    const { settings } = useAppSettings();
    const { modules } = useDynamicModules();
    const config = settings.customPlanConfig || { isEnabled: true, basePrice: 100, pricePerEmployee: 20, pricePerModule: 50 };

    const [employeeCount, setEmployeeCount] = useState<number>(5);
    const [selectedModules, setSelectedModules] = useState<string[]>([]);
    const [durationMonths, setDurationMonths] = useState<number>(1);

    const toggleModule = (moduleId: string) => {
        setSelectedModules(prev => 
            prev.includes(moduleId) 
                ? prev.filter(id => id !== moduleId)
                : [...prev, moduleId]
        );
    };

    const calculatePrice = () => {
        let total = config.basePrice;
        total += employeeCount * config.pricePerEmployee;
        total += selectedModules.length * config.pricePerModule;
        
        // Discount logic for yearly
        if (durationMonths === 12) {
            total = total * 10; // 2 months free
        } else {
            total = total * durationMonths;
        }
        
        return total;
    };

    const totalPrice = calculatePrice();

    const handleProceed = () => {
        const customPlanDetails = {
            id: 'custom-plan',
            name: 'কাস্টম প্যাকেজ',
            price: totalPrice,
            durationMonths,
            features: [
                `কর্মচারী লিমিট: ${employeeCount} জন`,
                `অতিরিক্ত সার্ভিস: ${selectedModules.length} টি`,
                'অনলাইন ব্যাকআপ',
                'পিডিএফ রিপোর্ট'
            ],
            customDetails: {
                employeeCount,
                selectedModules
            }
        };
        onSelectPlan(customPlanDetails);
    };

    if (!config.isEnabled) return null;

    return (
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-[2.5rem] p-6 md:p-10 shadow-2xl border border-gray-100 dark:border-gray-700 animate-fadeIn">
            <div className="text-center mb-10">
                <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">নিজের প্ল্যান নিজেই বানান</h2>
                <p className="text-gray-500 mt-2 font-medium">আপনার যতটুকু প্রয়োজন, ঠিক ততটুকুর জন্যই পে করুন।</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Configuration Section */}
                <div className="space-y-10">
                    
                    {/* Employee Slider */}
                    <div>
                        <div className="flex justify-between items-end mb-4">
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                <Icons.Users className="text-blue-500" size={20} />
                                কর্মচারী লিমিট
                            </h3>
                            <span className="text-2xl font-black text-blue-600 dark:text-blue-400">{employeeCount} <span className="text-sm text-gray-500">জন</span></span>
                        </div>
                        <input 
                            type="range" 
                            min="1" 
                            max="100" 
                            value={employeeCount} 
                            onChange={(e) => setEmployeeCount(Number(e.target.value))}
                            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                        <div className="flex justify-between text-xs text-gray-400 mt-2 font-bold">
                            <span>১ জন</span>
                            <span>১০০ জন</span>
                        </div>
                    </div>

                    {/* Additional Modules */}
                    {modules.length > 0 && (
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2 mb-4">
                                <Icons.Grid className="text-purple-500" size={20} />
                                অতিরিক্ত সার্ভিস (প্রতিটি ৳{config.pricePerModule})
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {modules.map(module => {
                                    const isSelected = selectedModules.includes(module.id);
                                    const IconComp = (Icons as any)[module.icon] || Icons.Box;
                                    return (
                                        <button
                                            key={module.id}
                                            onClick={() => toggleModule(module.id)}
                                            className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                                                isSelected 
                                                ? 'border-purple-500 bg-purple-50 dark:bg-purple-500/10' 
                                                : 'border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-500/50'
                                            }`}
                                        >
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isSelected ? 'bg-purple-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}>
                                                <IconComp size={16} />
                                            </div>
                                            <span className={`font-bold text-sm ${isSelected ? 'text-purple-700 dark:text-purple-400' : 'text-gray-700 dark:text-gray-300'}`}>
                                                {module.name}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Duration */}
                    <div>
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2 mb-4">
                            <Icons.Calendar className="text-emerald-500" size={20} />
                            মেয়াদ
                        </h3>
                        <div className="flex gap-4">
                            <button 
                                onClick={() => setDurationMonths(1)}
                                className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all ${durationMonths === 1 ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-emerald-300'}`}
                            >
                                ১ মাস
                            </button>
                            <button 
                                onClick={() => setDurationMonths(12)}
                                className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all relative ${durationMonths === 12 ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-emerald-300'}`}
                            >
                                <span className="absolute -top-3 -right-2 bg-rose-500 text-white text-[9px] px-2 py-0.5 rounded-full uppercase tracking-widest">২ মাস ফ্রি</span>
                                ১ বছর
                            </button>
                        </div>
                    </div>

                </div>

                {/* Summary Section */}
                <div className="bg-gray-50 dark:bg-gray-900 rounded-3xl p-6 md:p-8 border border-gray-200 dark:border-gray-700 flex flex-col">
                    <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-wider mb-6">আপনার প্যাকেজ</h3>
                    
                    <div className="space-y-4 flex-grow">
                        <div className="flex justify-between items-center text-sm font-medium text-gray-600 dark:text-gray-400">
                            <span>বেসিক ফি (ক্যাশ মেমো + রিপোর্ট)</span>
                            <span>৳{config.basePrice}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm font-medium text-gray-600 dark:text-gray-400">
                            <span>কর্মচারী ফি ({employeeCount} জন × ৳{config.pricePerEmployee})</span>
                            <span>৳{employeeCount * config.pricePerEmployee}</span>
                        </div>
                        {selectedModules.length > 0 && (
                            <div className="flex justify-between items-center text-sm font-medium text-gray-600 dark:text-gray-400">
                                <span>অতিরিক্ত সার্ভিস ({selectedModules.length} টি × ৳{config.pricePerModule})</span>
                                <span>৳{selectedModules.length * config.pricePerModule}</span>
                            </div>
                        )}
                        
                        <div className="w-full h-px bg-gray-200 dark:bg-gray-700 my-4"></div>
                        
                        <div className="flex justify-between items-center text-sm font-bold text-gray-800 dark:text-gray-200">
                            <span>মাসিক বিল</span>
                            <span>৳{config.basePrice + (employeeCount * config.pricePerEmployee) + (selectedModules.length * config.pricePerModule)}</span>
                        </div>

                        {durationMonths === 12 && (
                            <div className="flex justify-between items-center text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                <span>বাৎসরিক ডিসকাউন্ট (২ মাস ফ্রি)</span>
                                <span>-৳{(config.basePrice + (employeeCount * config.pricePerEmployee) + (selectedModules.length * config.pricePerModule)) * 2}</span>
                            </div>
                        )}
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-end mb-6">
                            <span className="text-gray-500 font-bold uppercase tracking-widest text-xs">সর্বমোট বিল</span>
                            <span className="text-4xl font-black text-blue-600 dark:text-blue-400">৳{totalPrice}</span>
                        </div>
                        <button 
                            onClick={handleProceed}
                            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-500/30 uppercase tracking-widest text-sm"
                        >
                            পেমেন্ট করুন
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomPlanBuilder;
