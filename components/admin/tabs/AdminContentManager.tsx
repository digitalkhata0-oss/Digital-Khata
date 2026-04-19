import React, { useState, useEffect } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../../firebase';
import { useAppContent, AppContent } from '../../../hooks/useAppContent';
import { useAppSettings } from '../../../hooks/useAppSettings';

const AdminContentManager: React.FC = () => {
    const { content, loading } = useAppContent();
    const { settings, updateSettings, loading: settingsLoading } = useAppSettings();

    const [formData, setFormData] = useState<AppContent | null>(null);
    const [navLabels, setNavLabels] = useState<Record<string, string>>({});
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (content) {
            setFormData(content);
        }
    }, [content]);

    useEffect(() => {
        if (settings && settings.customLabels && settings.customLabels.bn) {
            setNavLabels(settings.customLabels.bn);
        } else {
            // Default setup for current fields
            setNavLabels({
                home_page: 'ড্যাশবোর্ড',
                quick_actions: 'কুইক অ্যাকশন',
                employee: 'কর্মচারী',
                memo: 'মেমো',
                accounts: 'হিসাব',
                baki_khata: 'বাকি খাতা',
                settings: 'সেটিংস',
                categories: 'ক্যাটাগরি',
                subscription: 'সাবস্ক্রিপশন',
                profile: 'প্রোফাইল',
            });
        }
    }, [settings]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (!formData) return;
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleNavLabelChange = (key: string, value: string) => {
        setNavLabels(prev => ({ ...prev, [key]: value }));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData) return;

        setIsSaving(true);
        try {
            await setDoc(doc(db, 'systemConfig', 'appContent'), formData);
            
            // Save custom labels
            const newSettings = {
                ...settings,
                customLabels: {
                    ...(settings.customLabels || { en: {} }),
                    bn: navLabels
                }
            };
            await updateSettings(newSettings);

            setMessage('Content & Navigation Labels updated successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error("Error saving content:", error);
            alert("Failed to save content.");
        } finally {
            setIsSaving(false);
        }
    };

    if (loading || settingsLoading || !formData) {
        return <div className="text-emerald-400 font-mono animate-pulse">LOADING CONTENT...</div>;
    }

    const availableLabels = [
        { key: 'home_page', label: 'Dashboard Page' },
        { key: 'quick_actions', label: 'Dashboard Quick Actions Title' },
        { key: 'employee', label: 'Employee/Factory Page' },
        { key: 'memo', label: 'Memo Page' },
        { key: 'accounts', label: 'Accounts Page' },
        { key: 'baki_khata', label: 'Baki Khata Page' },
        { key: 'settings', label: 'Settings Page' },
        { key: 'categories', label: 'Categories Page' },
        { key: 'subscription', label: 'Subscription Page' },
        { key: 'profile', label: 'Profile Page' },
    ];

    return (
        <div className="max-w-2xl animate-fadeIn space-y-6">
            <div className="bg-[#0F1523] border border-[#1e293b] rounded-[2rem] p-6 sm:p-8">
                <div className="flex items-center gap-4 mb-8 border-b border-[#1e293b] pb-6">
                    <div className="w-12 h-12 bg-emerald-500/10 rounded-xl border border-emerald-500/20 flex items-center justify-center">
                        <span className="text-emerald-400 text-xl">📝</span>
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white uppercase tracking-widest">App Content Manager</h2>
                        <p className="text-xs font-mono text-slate-400 mt-1">Configure texts displayed on the About Us page & Navigation</p>
                    </div>
                </div>

                <form onSubmit={handleSave} className="space-y-6">
                    
                    {/* Navigation Labels Config */}
                    <div className="p-4 bg-black/20 rounded-xl border border-[#1e293b] space-y-4">
                        <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Navigation & Page Names (Bengali)</h3>
                        <p className="text-xs text-slate-400 mb-4">Edit the names of menus, mobile nav elements, and primary page titles.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {availableLabels.map((item) => (
                                <div key={item.key}>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-1 block">
                                        {item.label}
                                    </label>
                                    <input 
                                        type="text" 
                                        value={navLabels[item.key] || ''}
                                        onChange={(e) => handleNavLabelChange(item.key, e.target.value)}
                                        className="w-full bg-black/40 border border-slate-800 p-3 rounded-xl focus:border-emerald-500 outline-none text-white text-sm"
                                        placeholder={`e.g. ${item.label.split(' ')[0]}`}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Hero Section config */}
                    <div className="p-4 bg-black/20 rounded-xl border border-[#1e293b] space-y-4">
                        <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Hero Section (About Us)</h3>
                        <div>
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Hero Title</label>
                            <input 
                                type="text" 
                                name="aboutHeroTitle"
                                value={formData.aboutHeroTitle}
                                onChange={handleChange}
                                className="w-full bg-black/40 border border-slate-800 p-3 rounded-xl focus:border-emerald-500 outline-none text-white text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Hero Description</label>
                            <textarea 
                                name="aboutHeroDesc"
                                value={formData.aboutHeroDesc}
                                onChange={handleChange}
                                rows={3}
                                className="w-full bg-black/40 border border-slate-800 p-3 rounded-xl focus:border-emerald-500 outline-none text-white text-sm"
                            />
                        </div>
                    </div>

                    {/* Mission Section config */}
                    <div className="p-4 bg-black/20 rounded-xl border border-[#1e293b] space-y-4">
                        <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Mission Section</h3>
                        <div>
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Mission Title</label>
                            <input 
                                type="text" 
                                name="missionTitle"
                                value={formData.missionTitle}
                                onChange={handleChange}
                                className="w-full bg-black/40 border border-slate-800 p-3 rounded-xl focus:border-emerald-500 outline-none text-white text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Mission Description</label>
                            <textarea 
                                name="missionDesc"
                                value={formData.missionDesc}
                                onChange={handleChange}
                                rows={4}
                                className="w-full bg-black/40 border border-slate-800 p-3 rounded-xl focus:border-emerald-500 outline-none text-white text-sm"
                            />
                        </div>
                    </div>

                    {/* Contact Section config */}
                    <div className="p-4 bg-black/20 rounded-xl border border-[#1e293b] space-y-4">
                        <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Contact Section</h3>
                        <div>
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Contact Title</label>
                            <input 
                                type="text" 
                                name="contactTitle"
                                value={formData.contactTitle}
                                onChange={handleChange}
                                className="w-full bg-black/40 border border-slate-800 p-3 rounded-xl focus:border-emerald-500 outline-none text-white text-sm"
                            />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Support Email</label>
                                <input 
                                    type="text" 
                                    name="contactEmail"
                                    value={formData.contactEmail}
                                    onChange={handleChange}
                                    className="w-full bg-black/40 border border-slate-800 p-3 rounded-xl focus:border-emerald-500 outline-none text-white text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Primary Phone</label>
                                <input 
                                    type="text" 
                                    name="contactPhone1"
                                    value={formData.contactPhone1}
                                    onChange={handleChange}
                                    className="w-full bg-black/40 border border-slate-800 p-3 rounded-xl focus:border-emerald-500 outline-none text-white text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Secondary Contact Name</label>
                                <input 
                                    type="text" 
                                    name="contactName2"
                                    value={formData.contactName2}
                                    onChange={handleChange}
                                    className="w-full bg-black/40 border border-slate-800 p-3 rounded-xl focus:border-emerald-500 outline-none text-white text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Secondary Phone</label>
                                <input 
                                    type="text" 
                                    name="contactPhone2"
                                    value={formData.contactPhone2}
                                    onChange={handleChange}
                                    className="w-full bg-black/40 border border-slate-800 p-3 rounded-xl focus:border-emerald-500 outline-none text-white text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSaving}
                        className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl transition-all uppercase text-xs tracking-widest shadow-xl shadow-emerald-500/10 disabled:opacity-50"
                    >
                        {isSaving ? 'SAVING...' : 'SAVE CONTENT CHANGES'}
                    </button>

                    {message && (
                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-center font-bold text-xs uppercase tracking-widest">
                            {message}
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default AdminContentManager;
