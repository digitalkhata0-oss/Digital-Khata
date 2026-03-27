import React from 'react';

interface CalculationCardProps {
    title: string;
    quantityName: string;
    rateName: string;
    qtyLabel?: string;
    rateLabel?: string;
}

export const CalculationCard: React.FC<CalculationCardProps> = ({ 
    title, 
    quantityName, 
    rateName,
    qtyLabel = "সংখ্যা (জোড়া)",
    rateLabel = "রেট"
}) => {
    return (
        <div className="relative pt-3">
            <div className="relative border border-gray-700 rounded-xl p-4 mt-2">
                <label className="absolute -top-3 left-3 bg-[#1e2330] px-2 text-sm font-medium text-gray-400">
                    {title}
                </label>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <input 
                            type="number" 
                            name={quantityName} 
                            placeholder={qtyLabel} 
                            className="w-full p-3.5 bg-[#2b3245] border border-gray-700 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-white placeholder-gray-500 text-sm" 
                        />
                    </div>
                    <div>
                        <input 
                            type="number" 
                            step="0.01" 
                            name={rateName} 
                            placeholder={rateLabel} 
                            className="w-full p-3.5 bg-[#2b3245] border border-gray-700 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-white placeholder-gray-500 text-sm" 
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};