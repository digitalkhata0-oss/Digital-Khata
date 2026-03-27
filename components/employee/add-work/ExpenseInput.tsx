import React from 'react';

interface ExpenseInputProps {
    variant?: 'card' | 'full';
}

export const ExpenseInput: React.FC<ExpenseInputProps> = ({ variant = 'full' }) => {
    // We ignore variant for now to enforce the consistent dark theme look
    
    return (
        <div className="relative">
            <input 
                type="number" 
                step="0.01" 
                name="expense" 
                placeholder="অন্যান্য খরচ" 
                className="w-full p-4 bg-[#2b3245] border border-gray-700 rounded-xl focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-white placeholder-gray-500 transition-colors" 
            />
        </div>
    );
};