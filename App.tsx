import React from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { DataProvider } from './contexts/DataContext';
import { AppContent } from './components/AppContent';
import { ErrorBoundary } from './components/ErrorBoundary';

const App: React.FC = () => {
    return (
        <LanguageProvider>
            <AuthProvider>
                <ThemeProvider>
                    <NotificationProvider>
                        <DataProvider>
                            <ErrorBoundary>
                                <AppContent />
                            </ErrorBoundary>
                        </DataProvider>
                    </NotificationProvider>
                </ThemeProvider>
            </AuthProvider>
        </LanguageProvider>
    );
};

export default App;