import React, { useState, FormEvent } from 'react';
import { useData } from '../../contexts/DataContext';
import { SignatureModal } from '../modals/SignatureModal';
import { ImageService } from '../../services/imageService';

interface AddEmployeePageProps {
    onSuccess: () => void;
}

const AddEmployeePage: React.FC<AddEmployeePageProps> = ({ onSuccess }) => {
    const { addEmployee } = useData();
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Signature State
    const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
    const [signatureBlob, setSignatureBlob] = useState<Blob | null>(null);
    const [previewSignature, setPreviewSignature] = useState<string | null>(null);

    const handleSignatureSave = (blob: Blob) => {
        setSignatureBlob(blob);
        setPreviewSignature(URL.createObjectURL(blob));
        setIsSignatureModalOpen(false);
    };

    const [role, setRole] = useState<'worker' | 'manager'>('worker');
    const [permissions, setPermissions] = useState<string[]>([]);

    const togglePermission = (permId: string) => {
        if (permissions.includes(permId)) {
            setPermissions(permissions.filter(p => p !== permId));
        } else {
            setPermissions([...permissions, permId]);
        }
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        const form = e.currentTarget;
        const name = (form.elements.namedItem('name') as HTMLInputElement).value;
        const designation = (form.elements.namedItem('designation') as HTMLSelectElement).value;
        const mobile = (form.elements.namedItem('mobile') as HTMLInputElement).value;
        const bio = (form.elements.namedItem('bio') as HTMLTextAreaElement).value;

        const loginCode = Math.floor(10000000 + Math.random() * 90000000).toString();

        if (name && designation) {
            try {
                let signatureUrl = '';
                if (signatureBlob) {
                    const file = new File([signatureBlob], `sig_${Date.now()}.png`, { type: 'image/png' });
                    // We use a dummy path prefix, the service handles the actual storage logic
                    signatureUrl = await ImageService.upload(file, 'signatures');
                }

                await addEmployee({ 
                    name, 
                    designation, 
                    bio, 
                    loginCode, 
                    mobile, 
                    signatureUrl,
                    role,
                    permissions: role === 'manager' ? permissions : []
                });
                
                setMessage(`সফল! নতুন সদস্যের আইডি কোড: ${loginCode}`);
                setTimeout(() => {
                    onSuccess();
                }, 2000);
            } catch (error) {
                console.error(error);
                setMessage('তথ্য সেভ করতে সমস্যা হয়েছে।');
            } finally {
                setIsSubmitting(false);
            }
        } else {
            setIsSubmitting(false);
        }
    };

    // Common input styling
    const inputClass = "w-full p-4 bg-[#2b3245] border border-gray-700 rounded-xl text-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors placeholder-gray-500";
    const labelClass = "text-xs font-bold text-gray-400 uppercase tracking-wider ml-1 mb-1 block";

    return (
        <div className="max-w-2xl mx-auto pb-10">
            <div className="bg-[#1e2330] p-6 md:p-8 rounded-3xl shadow-2xl border border-gray-800">
                <div className="text-center mb-8 border-b border-gray-700 pb-4">
                    <h2 className="text-2xl font-black text-white uppercase tracking-tight">সদস্য নিবন্ধন</h2>
                    <p className="text-gray-400 text-xs font-medium mt-1 uppercase tracking-widest">নতুন কর্মীর প্রোফাইল তৈরি করুন</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className={labelClass}>পূর্ণ নাম</label>
                        <input 
                            type="text" 
                            name="name" 
                            placeholder="যেমন: মোঃ রহিম আলী" 
                            className={inputClass} 
                            required 
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="relative">
                            <label className={labelClass}>বিভাগ (Designation)</label>
                            <select 
                                name="designation" 
                                className={`${inputClass} appearance-none`}
                                required
                                defaultValue=""
                            >
                                <option value="" disabled>বিভাগ সিলেক্ট করুন</option>
                                <option value="Upper Man">আপার ম্যান</option>
                                <option value="Sole Man">সোলম্যান</option>
                                <option value="Fitting Man">ফিটিং ম্যান</option>
                                <option value="Helper">হেল্পার</option>
                                <option value="Other">অন্যান্য</option>
                            </select>
                            <div className="absolute right-4 top-[2.4rem] pointer-events-none text-gray-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                        <div>
                            <label className={labelClass}>মোবাইল নম্বর</label>
                            <input 
                                type="tel" 
                                name="mobile" 
                                placeholder="01XXXXXXXXX" 
                                className={inputClass} 
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="relative">
                            <label className={labelClass}>ভূমিকা (Role)</label>
                            <select 
                                value={role}
                                onChange={(e) => setRole(e.target.value as 'worker' | 'manager')}
                                className={`${inputClass} appearance-none`}
                            >
                                <option value="worker">কর্মী (Worker)</option>
                                <option value="manager">ম্যানেজার (Manager)</option>
                            </select>
                            <div className="absolute right-4 top-[2.4rem] pointer-events-none text-gray-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    </div>

                    {role === 'manager' && (
                        <div className="p-4 bg-[#2b3245] border border-gray-700 rounded-xl">
                            <label className={labelClass}>ম্যানেজার পারমিশন</label>
                            <div className="grid grid-cols-2 gap-3 mt-2">
                                {[
                                    { id: 'manage_employees', label: 'কর্মী ম্যানেজমেন্ট' },
                                    { id: 'view_reports', label: 'রিপোর্ট দেখা' },
                                    { id: 'manage_categories', label: 'ক্যাটাগরি ম্যানেজমেন্ট' },
                                    { id: 'add_work', label: 'কাজের হিসাব যোগ' }
                                ].map(perm => (
                                    <label key={perm.id} className="flex items-center gap-2 text-gray-300 text-sm cursor-pointer">
                                        <input 
                                            type="checkbox"
                                            checked={permissions.includes(perm.id)}
                                            onChange={() => togglePermission(perm.id)}
                                            className="rounded border-gray-600 bg-gray-800 text-blue-500 focus:ring-blue-500"
                                        />
                                        {perm.label}
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    <div>
                        <label className={labelClass}>অতিরিক্ত তথ্য (Bio)</label>
                        <textarea 
                            name="bio" 
                            rows={3} 
                            placeholder="গ্রাম, এনআইডি বা অন্যান্য তথ্য..." 
                            className={`${inputClass} resize-none`}
                        ></textarea>
                    </div>

                    {/* Signature Section */}
                    <div>
                        <label className={labelClass}>ডিজিটাল স্বাক্ষর</label>
                        <div className="p-4 bg-[#2b3245] border border-gray-700 rounded-xl flex items-center justify-between">
                            {previewSignature ? (
                                <div className="h-12 w-full flex items-center justify-center bg-white rounded-lg border border-gray-600">
                                    <img src={previewSignature} alt="Signature" className="h-full object-contain" />
                                </div>
                            ) : (
                                <span className="text-sm text-gray-500 italic">কোন স্বাক্ষর নেই</span>
                            )}
                            <button 
                                type="button"
                                onClick={() => setIsSignatureModalOpen(true)}
                                className="ml-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-xs font-bold rounded-lg transition-colors whitespace-nowrap"
                            >
                                {previewSignature ? 'পরিবর্তন করুন' : 'স্বাক্ষর দিন'}
                            </button>
                        </div>
                    </div>

                    <div className="pt-4">
                        {message && (
                            <div className={`mb-6 p-4 rounded-xl text-center font-bold text-sm animate-fadeIn ${message.includes('সফল') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                                {message}
                            </div>
                        )}
                        
                        <button 
                            type="submit" 
                            disabled={isSubmitting}
                            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-lg rounded-xl shadow-lg shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-70 flex items-center justify-center gap-3 uppercase tracking-tighter"
                        >
                            {isSubmitting ? (
                                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                                    সদস্য নিশ্চিত করুন
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* Signature Modal */}
            <SignatureModal 
                isOpen={isSignatureModalOpen} 
                onClose={() => setIsSignatureModalOpen(false)} 
                onSave={handleSignatureSave}
                isSaving={false} // Saving happens on form submit
            />
        </div>
    );
};

export default AddEmployeePage;