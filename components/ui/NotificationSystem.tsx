
import React, { useEffect, useState, useRef } from 'react';
import { useNotification, NotificationItem } from '../../contexts/NotificationContext';

// 1. Toast Container Component (Logic only, hidden)
export const ToastContainer: React.FC = () => {
    return null; 
};

// 2. Notification Bell & Dropdown Component
interface NotificationBellProps {
    className?: string;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ className }) => {
    const { notifications, unreadCount, markAsRead, clearAll, removeNotification } = useNotification();
    const [isOpen, setIsOpen] = useState(false);
    const [selectedNote, setSelectedNote] = useState<NotificationItem | null>(null); // State for popup modal
    const isOpenRef = useRef(false);

    // Filter to show only unread notifications in the list
    const visibleNotifications = notifications.filter(n => !n.read);

    const toggleDropdown = () => {
        if (isOpen) {
            markAsRead();
            setIsOpen(false);
            isOpenRef.current = false;
        } else {
            setIsOpen(true);
            isOpenRef.current = true;
        }
    };

    const handleNoteClick = (note: NotificationItem) => {
        setSelectedNote(note);
        setIsOpen(false); // Close dropdown
        isOpenRef.current = false;
        markAsRead(); // Mark messages as read since user interacted
    };

    const closePopup = () => {
        setSelectedNote(null);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest('.notification-container')) {
                if (isOpenRef.current) {
                    markAsRead();
                    setIsOpen(false);
                    isOpenRef.current = false;
                }
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [markAsRead]);

    return (
        <>
            <div className={`relative notification-container ${className || ''}`}>
                <button 
                    onClick={toggleDropdown}
                    className="relative p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white dark:border-gray-800 flex items-center justify-center min-w-[18px] animate-pulse">
                            {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                    )}
                </button>

                {isOpen && (
                    <div className="absolute right-0 top-full mt-2 w-80 max-w-[90vw] bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-[50] animate-fadeIn origin-top-right">
                        <div className="p-3 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                            <h3 className="font-bold text-sm text-gray-800 dark:text-gray-200">নোটিফিকেশন</h3>
                            {visibleNotifications.length > 0 && (
                                <button onClick={() => { markAsRead(); setIsOpen(false); isOpenRef.current = false; }} className="text-xs text-blue-500 hover:underline">সব পড়া হয়েছে</button>
                            )}
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                            {visibleNotifications.length === 0 ? (
                                <div className="p-8 text-center text-gray-400">
                                    <p className="text-xs">কোন নতুন নোটিফিকেশন নেই</p>
                                </div>
                            ) : (
                                visibleNotifications.map(note => (
                                    <div 
                                        key={note.id} 
                                        onClick={() => handleNoteClick(note)}
                                        className="p-3 border-b border-gray-50 dark:border-gray-700/50 hover:bg-blue-50 dark:hover:bg-gray-700/50 transition-colors flex gap-3 relative group cursor-pointer"
                                    >
                                        <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${
                                            note.type === 'success' ? 'bg-green-500' :
                                            note.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
                                        }`}></div>
                                        <div className="flex-1 pr-4">
                                            <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap line-clamp-2">{note.message}</p>
                                            <p className="text-[10px] text-gray-400 mt-1">{new Date(note.timestamp).toLocaleTimeString()}</p>
                                        </div>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); removeNotification(note.id); }}
                                            className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-opacity p-1"
                                        >
                                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Message Detail Popup Modal */}
            {selectedNote && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100 dark:border-gray-700">
                        <div className={`p-4 flex items-center justify-between border-b border-gray-100 dark:border-gray-700 ${
                            selectedNote.type === 'success' ? 'bg-green-50 dark:bg-green-900/20' :
                            selectedNote.type === 'error' ? 'bg-red-50 dark:bg-red-900/20' : 'bg-blue-50 dark:bg-blue-900/20'
                        }`}>
                            <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                <span className={`w-2.5 h-2.5 rounded-full ${
                                    selectedNote.type === 'success' ? 'bg-green-500' :
                                    selectedNote.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
                                }`}></span>
                                বিস্তারিত বার্তা
                            </h3>
                            <button onClick={closePopup} className="text-gray-400 hover:text-red-500 transition-colors p-1 bg-white dark:bg-gray-700 rounded-full">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        
                        <div className="p-6 max-h-[60vh] overflow-y-auto">
                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                                {selectedNote.message}
                            </p>
                            <p className="text-xs text-gray-400 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                                সময়: {new Date(selectedNote.timestamp).toLocaleString('bn-BD')}
                            </p>
                        </div>

                        <div className="p-4 bg-gray-50 dark:bg-gray-900/50 flex justify-end">
                            <button 
                                onClick={closePopup}
                                className="px-5 py-2 bg-gray-800 dark:bg-gray-700 text-white text-xs font-bold rounded-xl hover:bg-gray-900 dark:hover:bg-gray-600 transition-colors"
                            >
                                বন্ধ করুন
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
