
import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface NotificationItem {
    id: string;
    message: string;
    type: NotificationType;
    timestamp: number;
    read: boolean;
    toasted: boolean; // Tracks if the notification has been shown as a toast
}

interface NotificationContextType {
    notifications: NotificationItem[];
    unreadCount: number;
    notify: (message: string, type?: NotificationType) => void;
    markAsRead: () => void;
    markOneAsRead: (id: string) => void;
    markAsToasted: (id: string) => void;
    clearAll: () => void;
    removeNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);

    const notify = useCallback((message: string, type: NotificationType = 'info') => {
        const newNotification: NotificationItem = {
            id: Date.now().toString() + Math.random().toString(36).substring(2),
            message,
            type,
            timestamp: Date.now(),
            read: false,
            toasted: false,
        };

        setNotifications(prev => [newNotification, ...prev]);
    }, []);

    const markAsRead = useCallback(() => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }, []);

    const markOneAsRead = useCallback((id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }, []);

    const markAsToasted = useCallback((id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, toasted: true } : n));
    }, []);

    const clearAll = useCallback(() => {
        setNotifications([]);
    }, []);

    const removeNotification = useCallback((id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, []);

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, notify, markAsRead, markOneAsRead, markAsToasted, clearAll, removeNotification }}>
            {children}
        </NotificationContext.Provider>
    );
};
