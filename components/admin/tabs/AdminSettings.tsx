import React, { useState, useEffect } from 'react';
import { useAppSettings, Plan, AppSettings, BUSINESS_CATEGORIES } from '../../../hooks/useAppSettings';
import { BiometricService } from '../../../services/biometricService';
import { useAuth } from '../../../contexts/AuthContext';

const AdminSettings: React.FC = () => {
    const { settings, updateSettings, loading, addPlan, removePlan } = useAppSettings();
    const [message, setMessage] = useState('');
    const { currentUser } = useAuth();
    
    // UI State
    const [activeSection, setActiveSection] = useState<'biometric' | 'plans' | 'gateway' | 'billing' | 'customPlan' | null>(null);

    // Biometric state for Admin
    const [bioSupported, setBioSupported] = useState(false);
    const [bioEnabled, setBioEnabled] = useState(false);
    const [showBioModal, setShowBioModal] = useState(false);
    const [adminPassword, setAdminPassword] = useState('');
    const [isBioProcessing, setIsBioProcessing] = useState(false);
    const [isSavingPlan, setIsSavingPlan] = useState(false);

    useEffect(() => {
        BiometricService.isSupported().then(setBioSupported);
        setBioEnabled(localStorage.getItem('bio_enabled') === 'true');
    }, []);

    const [newPlan, setNewPlan] = useState<Partial<Plan>>({
        name: '',
        price: 0,
        durationMonths: 1,
        features: [''],
        category: 'general'
    });

    const gatewayEnabled = settings.gatewayConfig?.isEnabled || false;

    const handleNumberChange = (method: 'bkash' | 'nagad' | 'rocket' | 'bank', value: string) => {
        const newSettings = { 
            ...settings,
            paymentNumbers: { ...settings.paymentNumbers, [method]: value }
        };
        updateSettings(newSettings);
        showToast('তথ্য আপডেট হয়েছে!');
    };

    const handleGatewayConfigChange = (field: keyof AppSettings['gatewayConfig'], value: any) => {
        const newSettings = {
            ...settings,
            gatewayConfig: {
                ...settings.gatewayConfig,
                [field]: value
            }
        };
        updateSettings(newSettings);
        showToast('গেটওয়ে সেটিংস আপডেট হয়েছে!');
    };

    const handleCustomPlanConfigChange = (field: keyof NonNullable<AppSettings['customPlanConfig']>, value: any) => {
        const newSettings = {
            ...settings,
            customPlanConfig: {
                ...(settings.customPlanConfig || { isEnabled: true, basePrice: 100, pricePerEmployee: 20, pricePerModule: 50 }),
                [field]: value
            }
        };
        updateSettings(newSettings);
        showToast('কাস্টম প্ল্যান সেটিংস আপডেট হয়েছে!');
    };

    const handleBioToggle = () => {
        if (bioEnabled) {
            if(window.confirm('আপনি কি নিশ্চিত যে আপনি অ্যাডমিন ফিঙ্গারপ্রিন্ট লগইন বন্ধ করতে চান?')) {
                BiometricService.disable();
                setBioEnabled(false);
                showToast('ফিঙ্গারপ্রিন্ট লগইন বন্ধ করা হয়েছে।');
            }
        } else {
            setShowBioModal(true);
        }
    };

    const confirmBioSetup = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!adminPassword) return;

        setIsBioProcessing(true);
        try {
            if (currentUser?.email) {
                const success = await BiometricService.register(currentUser.email, adminPassword);
                if (success) {
                    setBioEnabled(true);
                    showToast('অ্যাডমিন ফিঙ্গারপ্রিন্ট সফলভাবে সক্রিয় হয়েছে!');
                    setShowBioModal(false);
                    setAdminPassword('');
                } else {
                    showToast("ফিঙ্গারপ্রিন্ট সেটআপ ব্যর্থ হয়েছে।");
                }
            }
        } catch (error) {
            showToast('ত্রুটি হয়েছে। আবার চেষ্টা করুন।');
        } finally {
            setIsBioProcessing(false);
        }
    };

    const handleAddPlan = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPlan.name || newPlan.price === undefined) return;
        
        setIsSavingPlan(true);
        try {
            const planToAdd: Plan = {
                ...newPlan as Plan,
                id: Date.now().toString(),
                features: newPlan.features?.filter(f => f.trim() !== '') || []
            };

            await addPlan(planToAdd);
            setNewPlan({ name: '', price: 0, durationMonths: 1, features: [''] });
            showToast('নতুন প্ল্যান যোগ হয়েছে!');
        } finally {
            setIsSavingPlan(false);
        }
    };

    const showToast = (msg: string) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 2000);
    };

    if (loading) return <div className="p-10 text-cyan-500 animate-pulse font-mono text-center uppercase">Decrypting Config Node...</div>;

    return (
        <div className="space-y-10 pb-20 animate-fadeIn max-w-6xl mx-auto">
            
            {/* Navigation / Grid */}
            {!activeSection ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {bioSupported && (
                        <button onClick={() => setActiveSection('biometric')} className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] hover:border-indigo-500/50 transition-all group text-left relative overflow-hidden">
                            <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all"></div>
                            <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-6 text-indigo-500 group-hover:scale-110 transition-transform border border-indigo-500/20">
                                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 3c1.268 0 2.39.234 3.414.659m-4.742 4.938L14.978 5.102M6.236 10.955L4.13 5.102m14.444 11.279c-1.129 1.433-2.483 2.664-4.007 3.64m1.118-13.593l3.374 3.374m-9.214 7.54l.054-.09" /></svg>
                            </div>
                            <h3 className="text-white font-black text-xl mb-2">Biometric Login</h3>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Admin Security</p>
                        </button>
                    )}
                    
                    <button onClick={() => setActiveSection('plans')} className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] hover:border-cyan-500/50 transition-all group text-left relative overflow-hidden">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/20 transition-all"></div>
                        <div className="w-14 h-14 bg-cyan-500/10 rounded-2xl flex items-center justify-center mb-6 text-cyan-500 group-hover:scale-110 transition-transform border border-cyan-500/20">
                            <span className="text-2xl">💎</span>
                        </div>
                        <h3 className="text-white font-black text-xl mb-2">Plan Manager</h3>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Subscriptions</p>
                    </button>

                    <button onClick={() => setActiveSection('gateway')} className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] hover:border-purple-500/50 transition-all group text-left relative overflow-hidden">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all"></div>
                        <div className="w-14 h-14 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-6 text-purple-500 group-hover:scale-110 transition-transform border border-purple-500/20">
                            <span className="text-2xl">💳</span>
                        </div>
                        <h3 className="text-white font-black text-xl mb-2">Auto Gateway</h3>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">API Config</p>
                    </button>

                    <button onClick={() => setActiveSection('billing')} className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] hover:border-pink-500/50 transition-all group text-left relative overflow-hidden">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-pink-500/10 rounded-full blur-2xl group-hover:bg-pink-500/20 transition-all"></div>
                        <div className="w-14 h-14 bg-pink-500/10 rounded-2xl flex items-center justify-center mb-6 text-pink-500 group-hover:scale-110 transition-transform border border-pink-500/20">
                            <span className="text-2xl">৳</span>
                        </div>
                        <h3 className="text-white font-black text-xl mb-2">Manual Billing</h3>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Terminals</p>
                    </button>

                    <button onClick={() => setActiveSection('customPlan')} className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] hover:border-emerald-500/50 transition-all group text-left relative overflow-hidden">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all"></div>
                        <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-6 text-emerald-500 group-hover:scale-110 transition-transform border border-emerald-500/20">
                            <span className="text-2xl">⚙️</span>
                        </div>
                        <h3 className="text-white font-black text-xl mb-2">Custom Plan</h3>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Pricing Config</p>
                    </button>
                </div>
            ) : (
                <div className="mb-6">
                    <button 
                        onClick={() => setActiveSection(null)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-all text-sm font-bold"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        Back to Settings
                    </button>
                </div>
            )}

            {/* Personal Security Section for Super Admin */}
            {activeSection === 'biometric' && bioSupported && (
                <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-indigo-500/30 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden animate-fadeIn">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
                        <div className="flex items-center gap-5">
                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg transition-all ${bioEnabled ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 ring-4 ring-emerald-500/10' : 'bg-slate-800 text-slate-500 border border-slate-700'}`}>
                                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 3c1.268 0 2.39.234 3.414.659m-4.742 4.938L14.978 5.102M6.236 10.955L4.13 5.102m14.444 11.279c-1.129 1.433-2.483 2.664-4.007 3.64m1.118-13.593l3.374 3.374m-9.214 7.54l.054-.09" /></svg>
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-white uppercase tracking-tighter">Admin Biometric Login</h3>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                                    {bioEnabled ? 'Secure Access Enabled' : 'Enable secure fingerprint access'}
                                </p>
                            </div>
                        </div>
                        <button 
                            onClick={handleBioToggle}
                            className={`px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all shadow-xl active:scale-95 ${bioEnabled ? 'bg-rose-600 text-white shadow-rose-900/40 hover:bg-rose-700' : 'bg-emerald-600 text-white shadow-emerald-900/40 hover:bg-emerald-700'}`}
                        >
                            {bioEnabled ? 'Disable Access' : 'Enable Access'}
                        </button>
                    </div>
                </div>
            )}

            {/* Password Confirmation Modal */}
            {showBioModal && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-md animate-fadeIn">
                    <div className="bg-slate-900 border border-slate-700 p-8 rounded-3xl max-w-sm w-full shadow-2xl relative">
                        <button onClick={() => setShowBioModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors">✕</button>
                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-500/30">
                                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                            </div>
                            <h3 className="text-xl font-bold text-white">ফিঙ্গারপ্রিন্ট সেট পাসওয়ার্ড নিশ্চিত করুন</h3>
                            <p className="text-slate-400 text-xs mt-2">ফিঙ্গারপ্রিন্ট এনক্রিপ্ট করার জন্য আপনার বর্তমান অ্যাডমিন পাসওয়ার্ডটি দিন.</p>
                        </div>
                        <form onSubmit={confirmBioSetup} className="space-y-4">
                            <input 
                                type="password" 
                                value={adminPassword}
                                onChange={(e) => setAdminPassword(e.target.value)}
                                placeholder="পাসওয়ার্ড"
                                className="w-full bg-black/40 border border-slate-700 p-4 rounded-xl text-white outline-none focus:border-indigo-500 transition-colors text-center font-bold tracking-widest"
                                autoFocus
                            />
                            <button 
                                type="submit" 
                                disabled={isBioProcessing}
                                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50 uppercase text-xs tracking-widest"
                            >
                                {isBioProcessing ? 'যাচাই হচ্ছে...' : 'নিশ্চিত করুন'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {activeSection === 'plans' && (
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden animate-fadeIn">
                    <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3 uppercase tracking-tighter">
                        <span className="w-10 h-10 bg-cyan-500/20 text-cyan-500 rounded-xl flex items-center justify-center text-lg">💎</span>
                        Subscription Plan Manager
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <form onSubmit={handleAddPlan} className="space-y-4 bg-black/20 p-6 rounded-3xl border border-slate-800">
                            <h4 className="text-sm font-black text-slate-400 uppercase mb-4">নতুন প্ল্যান তৈরি করুন</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <input type="text" placeholder="প্ল্যান নাম" value={newPlan.name} onChange={e => setNewPlan({...newPlan, name: e.target.value})} className="col-span-2 bg-slate-800 border border-slate-700 p-3 rounded-xl text-white text-sm outline-none focus:border-cyan-500" required />
                                <select 
                                    value={newPlan.category || 'general'} 
                                    onChange={e => setNewPlan({...newPlan, category: e.target.value})}
                                    className="col-span-2 bg-slate-800 border border-slate-700 p-3 rounded-xl text-white text-sm outline-none focus:border-cyan-500"
                                >
                                    {BUSINESS_CATEGORIES.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                                <input type="number" placeholder="মূল্য (৳)" value={newPlan.price} onChange={e => setNewPlan({...newPlan, price: Number(e.target.value)})} className="bg-slate-800 border border-slate-700 p-3 rounded-xl text-white text-sm outline-none focus:border-cyan-500" />
                                <input type="number" placeholder="মেয়াদ (মাস)" value={newPlan.durationMonths || ''} onChange={e => setNewPlan({...newPlan, durationMonths: Number(e.target.value)})} className="bg-slate-800 border border-slate-700 p-3 rounded-xl text-white text-sm outline-none focus:border-cyan-500" required />
                            </div>
                            <button type="submit" disabled={isSavingPlan} className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-xl transition-all uppercase text-xs disabled:opacity-50">
                                {isSavingPlan ? 'Saving...' : 'প্ল্যান সেভ করুন'}
                            </button>
                        </form>
                        <div className="space-y-4 overflow-y-auto max-h-[300px]">
                            <h4 className="text-sm font-black text-slate-400 uppercase">বিদ্যমান প্ল্যানসমূহ</h4>
                            {settings.plans.map((plan) => (
                                <div key={plan.id} className="bg-slate-800/50 border border-slate-700 p-4 rounded-2xl flex justify-between items-center">
                                    <div>
                                        <p className="font-bold text-white text-sm">{plan.name}</p>
                                        <p className="text-[10px] text-slate-500 uppercase font-black">
                                            ৳{plan.price} / {plan.durationMonths} মাস 
                                            {plan.category && ` • ${BUSINESS_CATEGORIES.find(c => c.id === plan.category)?.name || plan.category}`}
                                        </p>
                                    </div>
                                    <button onClick={() => { if(window.confirm('মুছে ফেলতে চান?')) removePlan(plan) }} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeSection === 'gateway' && (
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 relative overflow-hidden animate-fadeIn">
                    <div className="absolute top-8 right-8">
                        <button onClick={() => handleGatewayConfigChange('isEnabled', !gatewayEnabled)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${gatewayEnabled ? 'bg-cyan-600' : 'bg-slate-700'}`}>
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${gatewayEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>
                    <h3 className="text-xl font-black text-white mb-2 flex items-center gap-3 uppercase tracking-tighter">
                        <span className="w-10 h-10 bg-indigo-500/20 text-indigo-500 rounded-xl flex items-center justify-center text-sm">💳</span>
                        Auto Payment Gateway (API)
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-8">Aamarpay / SSLCommerz Integration</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Gateway Provider</label>
                            <select 
                                value={settings.gatewayConfig?.provider || 'aamarpay'}
                                onChange={(e) => handleGatewayConfigChange('provider', e.target.value)}
                                className="w-full bg-black/40 border border-slate-800 p-4 rounded-2xl focus:border-cyan-500 outline-none text-white text-sm"
                            >
                                <option value="aamarpay">Aamarpay</option>
                                <option value="sslcommerz">SSLCommerz</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Environment</label>
                            <select 
                                value={settings.gatewayConfig?.isSandbox ? 'true' : 'false'}
                                onChange={(e) => handleGatewayConfigChange('isSandbox', e.target.value === 'true')}
                                className="w-full bg-black/40 border border-slate-800 p-4 rounded-2xl focus:border-cyan-500 outline-none text-white text-sm"
                            >
                                <option value="true">Sandbox (Testing)</option>
                                <option value="false">Live (Production)</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Store ID</label>
                            <input 
                                type="text" 
                                defaultValue={settings.gatewayConfig?.storeId || ''}
                                onBlur={(e) => handleGatewayConfigChange('storeId', e.target.value)}
                                placeholder="aamarpay_store_id"
                                className="w-full bg-black/40 border border-slate-800 p-4 rounded-2xl focus:border-cyan-500 outline-none text-white font-mono text-sm"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Signature Key</label>
                            <input 
                                type="password" 
                                defaultValue={settings.gatewayConfig?.signatureKey || ''}
                                onBlur={(e) => handleGatewayConfigChange('signatureKey', e.target.value)}
                                placeholder="••••••••••••••••"
                                className="w-full bg-black/40 border border-slate-800 p-4 rounded-2xl focus:border-cyan-500 outline-none text-white font-mono text-sm"
                            />
                        </div>
                    </div>
                </div>
            )}

            {activeSection === 'billing' && (
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-xl animate-fadeIn">
                    <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3 uppercase tracking-tighter">
                        <span className="w-10 h-10 bg-pink-500/20 text-pink-500 rounded-xl flex items-center justify-center text-sm">৳</span>
                        Billing Terminals (Manual)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {(['bkash', 'nagad', 'rocket', 'bank'] as const).map(method => (
                            <div key={method} className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{method} Address/Info</label>
                                <input 
                                    type="text" 
                                    defaultValue={settings.paymentNumbers?.[method] || ''}
                                    onBlur={(e) => handleNumberChange(method, e.target.value)}
                                    className="w-full bg-black/40 border border-slate-800 p-4 rounded-2xl focus:border-cyan-500 outline-none text-white font-mono shadow-inner text-xs"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeSection === 'customPlan' && (
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-xl animate-fadeIn">
                    <div className="absolute top-8 right-8">
                        <button onClick={() => handleCustomPlanConfigChange('isEnabled', !(settings.customPlanConfig?.isEnabled ?? true))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${(settings.customPlanConfig?.isEnabled ?? true) ? 'bg-emerald-600' : 'bg-slate-700'}`}>
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${(settings.customPlanConfig?.isEnabled ?? true) ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>
                    <h3 className="text-xl font-black text-white mb-2 flex items-center gap-3 uppercase tracking-tighter">
                        <span className="w-10 h-10 bg-emerald-500/20 text-emerald-500 rounded-xl flex items-center justify-center text-sm">⚙️</span>
                        Custom Plan Pricing
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-8">Configure Build-Your-Own Plan Pricing</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Base Price (Monthly)</label>
                            <input 
                                type="number" 
                                defaultValue={settings.customPlanConfig?.basePrice ?? 100}
                                onBlur={(e) => handleCustomPlanConfigChange('basePrice', Number(e.target.value))}
                                className="w-full bg-black/40 border border-slate-800 p-4 rounded-2xl focus:border-emerald-500 outline-none text-white font-mono text-sm"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Price Per Employee</label>
                            <input 
                                type="number" 
                                defaultValue={settings.customPlanConfig?.pricePerEmployee ?? 20}
                                onBlur={(e) => handleCustomPlanConfigChange('pricePerEmployee', Number(e.target.value))}
                                className="w-full bg-black/40 border border-slate-800 p-4 rounded-2xl focus:border-emerald-500 outline-none text-white font-mono text-sm"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Price Per Extra Module</label>
                            <input 
                                type="number" 
                                defaultValue={settings.customPlanConfig?.pricePerModule ?? 50}
                                onBlur={(e) => handleCustomPlanConfigChange('pricePerModule', Number(e.target.value))}
                                className="w-full bg-black/40 border border-slate-800 p-4 rounded-2xl focus:border-emerald-500 outline-none text-white font-mono text-sm"
                            />
                        </div>
                    </div>
                </div>
            )}

            {message && <div className="fixed bottom-10 right-10 bg-cyan-600 text-white px-8 py-4 rounded-2xl shadow-2xl font-black text-xs uppercase animate-fadeIn z-50 border border-white/20">{message}</div>}
        </div>
    );
};

export default AdminSettings;
