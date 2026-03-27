
import React, { useState } from 'react';

const AdminSupportInbox: React.FC = () => {
    // Mock Data for now
    const [messages] = useState([
        { id: 1, user: 'Rahim Shoes', subject: 'Payment Issue', time: '10:30 AM', preview: 'I tried to pay via Bkash but...', status: 'unread', priority: 'high' },
        { id: 2, user: 'Karim Footwear', subject: 'Feature Request', time: 'Yesterday', preview: 'Can we have a darker mode?', status: 'read', priority: 'low' },
        { id: 3, user: 'Star Leather', subject: 'Bug Report', time: '2 days ago', preview: 'The total calculation is off by...', status: 'read', priority: 'medium' },
        { id: 4, user: 'New User Test', subject: 'Account Activation', time: '3 days ago', preview: 'Please activate my trial.', status: 'unread', priority: 'high' },
    ]);

    const [selectedMsg, setSelectedMsg] = useState<any>(null);

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-200px)] animate-fadeIn">
            {/* Message List */}
            <div className={`flex-1 bg-slate-900 border border-slate-800 rounded-[2rem] overflow-hidden flex flex-col ${selectedMsg ? 'hidden lg:flex' : 'flex'}`}>
                <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="font-black text-white uppercase tracking-tight">Encrypted Inbox</h3>
                    <span className="bg-cyan-600 text-white text-[10px] font-bold px-2 py-1 rounded-full">{messages.filter(m => m.status === 'unread').length} New</span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {messages.map((msg) => (
                        <div 
                            key={msg.id}
                            onClick={() => setSelectedMsg(msg)}
                            className={`p-4 rounded-2xl cursor-pointer transition-all border border-transparent ${
                                selectedMsg?.id === msg.id 
                                ? 'bg-cyan-900/20 border-cyan-500/30' 
                                : 'bg-slate-800/50 hover:bg-slate-800'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <h4 className={`font-bold text-sm ${msg.status === 'unread' ? 'text-white' : 'text-slate-400'}`}>{msg.user}</h4>
                                <span className="text-[10px] text-slate-500 font-mono">{msg.time}</span>
                            </div>
                            <p className="text-xs text-slate-300 font-medium truncate mb-2">{msg.subject}</p>
                            <div className="flex gap-2">
                                {msg.priority === 'high' && <span className="text-[8px] bg-rose-500/20 text-rose-400 px-2 py-0.5 rounded border border-rose-500/30 font-bold uppercase">High Priority</span>}
                                {msg.status === 'unread' && <span className="text-[8px] bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded border border-cyan-500/30 font-bold uppercase">Unread</span>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Message Viewer */}
            <div className={`flex-[2] bg-slate-900 border border-slate-800 rounded-[2rem] overflow-hidden flex-col ${selectedMsg ? 'flex' : 'hidden lg:flex'}`}>
                {selectedMsg ? (
                    <>
                        <div className="p-6 border-b border-slate-800 flex justify-between items-start bg-slate-950/30">
                            <div>
                                <button onClick={() => setSelectedMsg(null)} className="lg:hidden text-cyan-500 text-xs font-bold mb-4">← Back</button>
                                <h2 className="text-2xl font-black text-white">{selectedMsg.subject}</h2>
                                <p className="text-sm text-slate-400 font-mono mt-1">From: <span className="text-cyan-400">{selectedMsg.user}</span></p>
                            </div>
                            <div className="flex gap-2">
                                <button className="p-2 bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 p-8 overflow-y-auto">
                            <p className="text-slate-300 leading-relaxed font-medium">
                                {selectedMsg.preview} <br/><br/>
                                (Full message content would be loaded from database here...) <br/>
                                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                            </p>
                        </div>
                        <div className="p-6 border-t border-slate-800 bg-slate-950/30">
                            <div className="flex gap-4">
                                <textarea className="flex-1 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white text-sm outline-none focus:border-cyan-500" placeholder="Type your secure reply..." rows={2}></textarea>
                                <button className="bg-cyan-600 hover:bg-cyan-500 text-white font-black px-6 rounded-xl uppercase text-xs tracking-widest transition-all">Send</button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-600">
                        <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                        </div>
                        <p className="font-bold uppercase tracking-widest text-xs">Select a secure transmission to decrypt</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminSupportInbox;
