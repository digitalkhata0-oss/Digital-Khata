
import React from 'react';

interface InputGroupProps {
    label: string;
    value: string;
    onChange: (val: string) => void;
    type?: string;
    placeholder?: string;
}

export const InputGroup: React.FC<InputGroupProps> = ({ label, value, onChange, type = "text", placeholder }) => (
    <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</label>
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-sm font-medium border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none transition-all dark:text-white"/>
    </div>
);
