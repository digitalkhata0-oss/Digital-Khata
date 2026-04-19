
import React, { useRef, useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';

interface FactoryFormProps {
    formData: any;
    setFormData: (data: any) => void;
    onSubmit: (e: React.FormEvent) => void;
    isUpdating: boolean;
    isUploading: boolean;
    onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemoveLogo: () => void;
}

const SUPER_ADMIN_EMAIL = "digitalkhata0@gmail.com";

export const FactoryForm: React.FC<FactoryFormProps> = ({ 
    formData, setFormData, onSubmit, isUpdating, isUploading, onLogoUpload, onRemoveLogo 
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { userData } = useData();
    const { currentUser } = useAuth();
    const [copied, setCopied] = useState(false);

    const isAdmin = currentUser?.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

    const handleCopyCode = () => {
        if (userData?.factoryCode) {
            navigator.clipboard.writeText(userData.factoryCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };
    
    // Improved styling classes for consistent look
    const sectionClass = "bg-white dark:bg-gray-800 p-5 md:p-8 rounded-3xl md:rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-700 mb-6 transition-all hover:shadow-md";
    const groupClass = "space-y-6 mb-8";
    const groupTitleClass = "text-sm font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4 border-b border-gray-100 dark:border-gray-700 pb-2 flex items-center gap-2";
    const inputContainerClass = "relative group";
    const labelClass = "block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 ml-1 transition-colors group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400";
    const inputClass = "w-full p-4 bg-gray-50 dark:bg-gray-900/50 border-2 border-gray-200 dark:border-gray-600 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold shadow-sm transition-all duration-300 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600 hover:border-gray-300 dark:hover:border-gray-500";

    const updateField = (field: string, value: any) => {
        setFormData({ ...formData, [field]: value });
    };

    return (
        <form onSubmit={onSubmit} className={sectionClass}>
            <h2 className="text-2xl font-black text-center mb-10 text-gray-800 dark:text-gray-100 uppercase tracking-tight flex items-center justify-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                </div>
                ফ্যাক্টরি প্রোফাইল সেটিংস
            </h2>

            {/* Logo Upload Section */}
            <div className="flex flex-col items-center justify-center mb-8">
                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <div className={`w-32 h-32 md:w-36 md:h-36 rounded-full border-4 flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-gray-900 transition-all duration-300 ${formData.logoUrl ? 'border-blue-500 p-1 shadow-xl' : 'border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                        {isUploading ? (
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                <span className="text-[10px] font-bold text-blue-600">Uploading...</span>
                            </div>
                        ) : formData.logoUrl ? (
                            <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-contain rounded-full bg-white" />
                        ) : (
                            <div className="text-center text-gray-400 group-hover:text-blue-500 transition-colors">
                                <svg className="w-10 h-10 mx-auto mb-2" stroke="currentColor" fill="none" viewBox="0 0 48 48"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                <span className="text-[10px] font-black uppercase tracking-widest block">Upload Logo</span>
                            </div>
                        )}
                    </div>
                    
                    {/* Hover Overlay for Change */}
                    {formData.logoUrl && !isUploading && (
                        <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-white text-xs font-bold">Change</span>
                        </div>
                    )}

                    {formData.logoUrl && (
                        <button 
                            type="button" 
                            onClick={(e) => { e.stopPropagation(); onRemoveLogo(); }} 
                            className="absolute -top-2 -right-2 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition-transform hover:scale-110 z-10"
                            title="Remove Logo"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    )}
                    <input type="file" ref={fileInputRef} accept="image/*" onChange={onLogoUpload} className="hidden"/>
                </div>
                <p className="text-[10px] text-gray-400 mt-3 font-medium">JPG, PNG format (Max 2MB)</p>
            </div>

            {/* Factory Identity */}
            <div className={groupClass}>
                <h3 className={groupTitleClass}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                    মৌলিক তথ্য
                </h3>
                <div className="grid grid-cols-1 gap-6">
                    <div className={inputContainerClass}>
                        <label className={labelClass}>প্রতিষ্ঠানের নাম (Factory Name)</label>
                        <input 
                            type="text" 
                            value={formData.factoryName} 
                            onChange={e => updateField('factoryName', e.target.value)} 
                            className={inputClass} 
                            required 
                            placeholder="আপনার প্রতিষ্ঠানের নাম লিখুন" 
                        />
                    </div>
                    <div className={inputContainerClass}>
                        <label className={labelClass}>স্লোগান বা ট্যাগলাইন (Slogan)</label>
                        <input 
                            type="text" 
                            value={formData.slogan} 
                            onChange={e => updateField('slogan', e.target.value)} 
                            className={inputClass} 
                            placeholder="আপনার ব্যবসার স্লোগান" 
                        />
                    </div>
                </div>
            </div>

            {/* Proprietor Info */}
            <div className={groupClass}>
                <h3 className={groupTitleClass}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    মালিকের তথ্য
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className={inputContainerClass}>
                        <label className={labelClass}>প্রোপ্রাইটার নাম</label>
                        <input 
                            type="text" 
                            value={formData.proprietorName} 
                            onChange={e => updateField('proprietorName', e.target.value)} 
                            className={inputClass} 
                            placeholder="মালিকের নাম" 
                        />
                    </div>
                    <div className={inputContainerClass}>
                        <label className={labelClass}>মোবাইল নম্বর</label>
                        <input 
                            type="tel" 
                            value={formData.proprietorMobile} 
                            onChange={e => updateField('proprietorMobile', e.target.value)} 
                            className={inputClass} 
                            placeholder="01XXXXXXXXX" 
                        />
                    </div>
                </div>
            </div>

            {/* Address */}
            <div className={groupClass}>
                <h3 className={groupTitleClass}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    ঠিকানা
                </h3>
                <div className={inputContainerClass}>
                    <label className={labelClass}>ঠিকানা (Address)</label>
                    <textarea 
                        rows={3} 
                        value={formData.address} 
                        onChange={e => updateField('address', e.target.value)} 
                        className={inputClass} 
                        placeholder="পূর্ণাঙ্গ ঠিকানা লিখুন..." 
                        style={{resize: 'none'}} 
                    />
                </div>
            </div>

            {/* Preferences */}
            <div className={groupClass}>
                <h3 className={groupTitleClass}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>
                    কাস্টমাইজেশন
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className={inputContainerClass}>
                        <label className={labelClass}>মেমো হেডার টেক্সট</label>
                        <input 
                            type="text" 
                            value={formData.memoHeaderText} 
                            onChange={e => updateField('memoHeaderText', e.target.value)} 
                            className={inputClass} 
                            placeholder="যেমন: বিসমিল্লাহির রাহমানির রাহিম" 
                        />
                        <p className="text-[10px] text-gray-400 mt-1 ml-1">ক্যাশ মেমো এবং রিপোর্টের উপরে এই লেখাটি থাকবে</p>
                    </div>
                    <div className={inputContainerClass}>
                        <label className={labelClass}>পেমেন্ট মেথড (সাবস্ক্রিপশন)</label>
                        <select 
                            value={formData.preferredPaymentMethod}
                            onChange={(e) => updateField('preferredPaymentMethod', e.target.value)}
                            className={inputClass}
                        >
                            <option value="bkash">বিকাশ (Bkash)</option>
                            <option value="nagad">নগদ (Nagad)</option>
                            <option value="rocket">রকেট (Rocket)</option>
                            <option value="bank">ব্যাংক ট্রান্সফার (Bank Transfer)</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="pt-6">
                <button 
                    type="submit" 
                    disabled={isUpdating} 
                    className={`w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-lg rounded-2xl shadow-xl shadow-blue-500/30 active:scale-95 transition-all disabled:opacity-70 flex items-center justify-center gap-3`}
                >
                    {isUpdating ? (
                        <>
                            <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                            তথ্য আপডেট হচ্ছে...
                        </>
                    ) : (
                        <>
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                            সেভ করুন
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};
