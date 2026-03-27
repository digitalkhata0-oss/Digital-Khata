
import React, { useState } from 'react';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../../services/firebase';

const AdminNotifications: React.FC = () => {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [message, setMessage] = useState('');

    const sendBroadcast = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !body) return;

        setIsSending(true);
        try {
            // Updated to setDoc with merge to prevent "No document to update" error
            const globalRef = doc(db, "systemConfig", "global");
            await setDoc(globalRef, {
                lastBroadcast: {
                    title,
                    body,
                    sentAt: Timestamp.now(),
                    id: Date.now().toString()
                }
            }, { merge: true });
            setMessage('নোটিফিকেশন সকল ইউজারের কাছে পাঠানো হয়েছে!');
            setTitle('');
            setBody('');
            setTimeout(() => setMessage(''), 3000);
        } catch (e) {
            console.error(e);
            alert('নোটিফিকেশন পাঠানো যায়নি।');
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="max-w-2xl animate-fadeIn">
            <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl"></div>
                
                <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3 uppercase tracking-tighter">
                    <span className="w-10 h-10 bg-cyan-500/20 text-cyan-500 rounded-xl flex items-center justify-center text-lg">📢</span>
                    Global Broadcast
                </h3>

                <form onSubmit={sendBroadcast} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Notification Title</label>
                        <input 
                            type="text" 
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="যেমন: নতুন আপডেট এসেছে!"
                            className="w-full bg-black/40 border border-slate-800 p-4 rounded-2xl focus:border-cyan-500 outline-none text-white font-bold"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Message Body</label>
                        <textarea 
                            value={body}
                            onChange={e => setBody(e.target.value)}
                            rows={4}
                            placeholder="বিস্তারিত মেসেজটি এখানে লিখুন..."
                            className="w-full bg-black/40 border border-slate-800 p-4 rounded-2xl focus:border-cyan-500 outline-none text-white text-sm resize-none"
                            required
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSending}
                        className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-2xl transition-all uppercase text-sm shadow-xl shadow-cyan-500/20 disabled:opacity-50"
                    >
                        {isSending ? 'Sending Pulse...' : 'Send to All Users'}
                    </button>
                </form>

                {message && (
                    <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500 text-center font-bold text-sm animate-fadeIn">
                        {message}
                    </div>
                )}
            </div>

            <div className="mt-8 bg-slate-900/50 border border-slate-800/50 p-6 rounded-[2rem]">
                <h4 className="text-xs font-black text-slate-500 uppercase mb-3 tracking-widest">How it works?</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                    যখন আপনি এখান থেকে ব্রডকাস্ট পাঠাবেন, তখন সকল অনলাইন ইউজারের অ্যাপে একটি পুশ নোটিফিকেশন বা টোস্ট মেসেজ প্রদর্শিত হবে। এটি ইউজারের স্ক্রিনে সরাসরি দেখা যাবে।
                </p>
            </div>
        </div>
    );
};

export default AdminNotifications;
