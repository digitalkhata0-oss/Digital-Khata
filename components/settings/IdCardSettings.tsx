import React from 'react';
import { IdCardTheme } from '../../types';

interface IdCardSettingsProps {
    theme: IdCardTheme;
    onChange: (theme: IdCardTheme) => void;
}

export const IdCardSettings: React.FC<IdCardSettingsProps> = ({ theme, onChange }) => {
    // Safety check to prevent crashing if theme is undefined initially
    if (!theme) return null;

    const handleChange = (key: keyof IdCardTheme, value: string) => {
        onChange({ ...theme, [key]: value });
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-700 mb-6">
            <h2 className="text-2xl font-black text-center mb-8 text-gray-800 dark:text-gray-100 uppercase tracking-tight flex items-center justify-center gap-2">
                <svg className="w-6 h-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0c0 .884-.896 1.794-1.5 2.5a2.38 2.38 0 01-1.5-2.5C7 5.75 7.558 5.093 8.5 4c.942 1.093 1.5 1.75 1.5 2.5z" /></svg>
                ID Card Customization
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Header Color</label>
                    <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 p-2 rounded-xl border border-gray-200 dark:border-gray-600">
                        <input 
                            type="color" 
                            value={theme.headerColor || '#111827'} 
                            onChange={(e) => handleChange('headerColor', e.target.value)} 
                            className="w-12 h-12 rounded-lg cursor-pointer border-none bg-transparent p-0" 
                        />
                        <input 
                            type="text" 
                            value={theme.headerColor || '#111827'} 
                            onChange={(e) => handleChange('headerColor', e.target.value)} 
                            className="flex-1 p-2 bg-transparent text-sm font-mono text-gray-800 dark:text-white outline-none" 
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Accent Color</label>
                    <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 p-2 rounded-xl border border-gray-200 dark:border-gray-600">
                        <input 
                            type="color" 
                            value={theme.accentColor || '#eab308'} 
                            onChange={(e) => handleChange('accentColor', e.target.value)} 
                            className="w-12 h-12 rounded-lg cursor-pointer border-none bg-transparent p-0" 
                        />
                        <input 
                            type="text" 
                            value={theme.accentColor || '#eab308'} 
                            onChange={(e) => handleChange('accentColor', e.target.value)} 
                            className="flex-1 p-2 bg-transparent text-sm font-mono text-gray-800 dark:text-white outline-none" 
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Text Color</label>
                    <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 p-2 rounded-xl border border-gray-200 dark:border-gray-600">
                        <input 
                            type="color" 
                            value={theme.textColor || '#1f2937'} 
                            onChange={(e) => handleChange('textColor', e.target.value)} 
                            className="w-12 h-12 rounded-lg cursor-pointer border-none bg-transparent p-0" 
                        />
                        <input 
                            type="text" 
                            value={theme.textColor || '#1f2937'} 
                            onChange={(e) => handleChange('textColor', e.target.value)} 
                            className="flex-1 p-2 bg-transparent text-sm font-mono text-gray-800 dark:text-white outline-none" 
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Font Family</label>
                    <div className="bg-gray-50 dark:bg-gray-700 p-2 rounded-xl border border-gray-200 dark:border-gray-600">
                        <select 
                            value={theme.fontFamily || "'Hind Siliguri', sans-serif"} 
                            onChange={(e) => handleChange('fontFamily', e.target.value)} 
                            className="w-full p-2 bg-transparent text-sm font-bold text-gray-800 dark:text-white outline-none"
                        >
                            <option value="'Hind Siliguri', sans-serif">Hind Siliguri (Bengali Standard)</option>
                            <option value="'Oswald', sans-serif">Oswald (Modern)</option>
                            <option value="'Tiro Bangla', serif">Tiro Bangla (Traditional)</option>
                            <option value="'Roboto', sans-serif">Roboto (Clean)</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    );
};