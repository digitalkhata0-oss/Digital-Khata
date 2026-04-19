import React from 'react';
import { BookOpen } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface BakiKhataProps {
    navigate?: (page: string, param?: string) => void;
}

const BakiKhata: React.FC<BakiKhataProps> = ({ navigate }) => {
    const { t } = useLanguage();
    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-600 dark:text-orange-400">
                        <BookOpen size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white">{t('baki_khata')}</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{t('baki_khata_desc')}</p>
                    </div>
                </div>
                
                <div className="text-center py-12">
                    <p className="text-slate-500 dark:text-slate-400">{t('coming_soon')}</p>
                </div>
            </div>
        </div>
    );
};

export default BakiKhata;
