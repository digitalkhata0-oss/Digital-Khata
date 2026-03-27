import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const AboutUsPage: React.FC = () => {
    const { language } = useLanguage();

    const features = [
      {
        title: language === 'bn' ? 'ক্লাউড ব্যাকআপ' : 'Cloud Backup',
        desc: language === 'bn' ? 'আপনার সকল তথ্য রিয়েল-টাইম ক্লাউড স্টোরেজে সুরক্ষিত থাকে।' : 'All your data is securely saved in real-time cloud storage.',
        icon: '☁️'
      },
      {
        title: language === 'bn' ? 'বায়োমেট্রিক নিরাপত্তা' : 'Biometric Security',
        desc: language === 'bn' ? 'ফিঙ্গারপ্রিন্ট ব্যবহার করে দ্রুত ও নিরাপদ লগইন সুবিধা।' : 'Fast and secure login using fingerprint technology.',
        icon: '🔐'
      },
      {
        title: language === 'bn' ? 'অফলাইন সুবিধা' : 'Offline Access',
        desc: language === 'bn' ? 'ইন্টারনেট না থাকলেও হিসাব রাখা সম্ভব, যা পরে অটো সিঙ্ক হবে।' : 'Manage accounts without internet, auto-syncs when online.',
        icon: '📡'
      },
      {
        title: language === 'bn' ? 'ডিজিটাল আইডি কার্ড' : 'Digital ID Cards',
        desc: language === 'bn' ? 'কর্মচারীদের জন্য আধুনিক QR কোড যুক্ত আইডি কার্ড জেনারেশন।' : 'Generate modern QR-coded ID cards for all employees.',
        icon: '🪪'
      }
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-10 pb-24 animate-fadeIn">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-800 to-purple-900 rounded-[3rem] p-8 md:p-16 text-center text-white shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -ml-20 -mb-20"></div>
                
                <div className="relative z-10 space-y-6">
                    <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-3xl flex items-center justify-center mx-auto shadow-inner border border-white/30 transform rotate-12">
                        <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase">
                        Digital Khata
                    </h1>
                    <p className="text-lg md:text-xl font-medium text-blue-100 max-w-2xl mx-auto leading-relaxed">
                        {language === 'bn' 
                            ? 'ক্ষুদ্র ও মাঝারি ব্যবসায়ীদের জন্য একটি পূর্ণাঙ্গ ডিজিটাল সমাধান। আপনার ব্যবসার হিসাব হোক আরও সহজ ও আধুনিক।' 
                            : 'A complete digital solution for small and medium enterprises. Make your business accounting easier and more modern.'}
                    </p>
                </div>
            </div>

            {/* Content Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-4">
                <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
                        <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
                        {language === 'bn' ? 'আমাদের লক্ষ্য' : 'Our Mission'}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed font-medium text-base">
                        {language === 'bn' 
                            ? 'ডিজিটাল খাতা-এর মূল উদ্দেশ্য হলো সনাতন পদ্ধতির হিসাব ব্যবস্থাকে ডিজিটালাইজ করা। বিশেষ করে জুতা উৎপাদনকারী কারখানা বা এই ধরণের প্রোডাকশন ভিত্তিক ব্যবসার সকল হিসাব (কর্মচারীর কাজ, দৈনিক খরচ, ক্যাশ মেমো) এক জায়গায় নিখুঁতভাবে সংরক্ষণ করা।'
                            : 'The main goal of Digital Khata is to digitize traditional accounting systems. Specifically for shoe manufacturing factories or production-based businesses, keeping all records (employee work, daily expenses, cash memos) accurately in one place.'}
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                        {language === 'bn' ? 'যোগাযোগ' : 'Contact Us'}
                    </h3>
                    <div className="space-y-4">
                        <div className="flex items-center gap-4 group">
                            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600">
                                📧
                            </div>
                            <span className="text-gray-600 dark:text-gray-300 font-bold text-sm">digitalkhata0@gmail.com</span>
                        </div>
                        <div className="flex items-center gap-4 group">
                            <div className="w-10 h-10 bg-green-50 dark:bg-green-900/30 rounded-xl flex items-center justify-center text-green-600">
                                📱
                            </div>
                            <span className="text-gray-600 dark:text-gray-300 font-bold text-sm">+880 1911-904067</span>
                        </div>
                        <div className="flex items-center gap-4 group">
                            <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/30 rounded-xl flex items-center justify-center text-purple-600">
                                👨‍💻
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">রাশেদুল ইসলাম</p>
                                <span className="text-gray-600 dark:text-gray-300 font-bold text-sm">+880 1xxxx-xxxxxx</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Feature Grid */}
            <div className="px-4 space-y-8">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white text-center">
                    {language === 'bn' ? 'কেন ডিজিটাল খাতা সেরা?' : 'Why Choose Digital Khata?'}
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {features.map((f, i) => (
                        <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm text-center hover:shadow-md transition-shadow">
                            <div className="text-3xl mb-3">{f.icon}</div>
                            <h4 className="font-bold text-gray-800 dark:text-white text-sm mb-1">{f.title}</h4>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium uppercase leading-tight">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer Credit */}
            <div className="text-center pt-10 text-gray-400 dark:text-gray-600 font-bold text-xs uppercase tracking-[0.3em]">
                Version 1.0.0 | Dev Node: Stable
            </div>
        </div>
    );
};

export default AboutUsPage;