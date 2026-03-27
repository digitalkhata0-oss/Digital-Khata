
import React from 'react';
import { useData } from '../contexts/DataContext';

const SubscriptionPage: React.FC = () => {
    const { handleSubscription } = useData();

    const onSubscribe = async (plan: 'monthly' | 'yearly') => {
        try {
            await handleSubscription(plan);
            alert('সাবস্ক্রিপশন সফল হয়েছে!');
            // Navigation would be handled by the parent component or a router
        } catch (error) {
            alert('সাবস্ক্রিপশন সফল হয়নি।');
        }
    };
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-2">আপনার প্ল্যান বেছে নিন</h2>
            <p className="text-center text-gray-600 dark:text-gray-400 mb-8">ডিজিটাল খাতা-এর সকল ফিচার আনলক করুন।</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 text-center flex flex-col">
                    <h3 className="text-2xl font-semibold">মাসিক প্ল্যান</h3>
                    <p className="text-4xl font-bold my-4">৳১০০<span className="text-lg font-normal">/মাস</span></p>
                    <ul className="space-y-2 text-gray-600 dark:text-gray-400 flex-grow">
                        <li>✓ কর্মচারী ম্যানেজমেন্ট</li>
                        <li>✓ ক্যাশ মেমো তৈরি</li>
                        <li>✓ দৈনিক হিসাব</li>
                        <li>✓ ক্লাউড ব্যাকআপ</li>
                    </ul>
                    <button onClick={() => onSubscribe('monthly')} className="mt-6 w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700">এই প্ল্যানটি কিনুন</button>
                </div>
                <div className="border-2 border-blue-500 rounded-lg p-6 text-center relative flex flex-col">
                    <span className="absolute top-0 -translate-y-1/2 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full">জনপ্রিয়</span>
                    <h3 className="text-2xl font-semibold">বার্ষিক প্ল্যান</h3>
                    <p className="text-4xl font-bold my-4">৳১০০০<span className="text-lg font-normal">/বছর</span></p>
                     <ul className="space-y-2 text-gray-600 dark:text-gray-400 flex-grow">
                        <li>✓ সকল মাসিক ফিচার</li>
                        <li>✓ ২ মাস ছাড়!</li>
                        <li>✓ অগ্রাধিকার সাপোর্ট</li>
                    </ul>
                    <button onClick={() => onSubscribe('yearly')} className="mt-6 w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700">এই প্ল্যানটি কিনুন</button>
                </div>
            </div>
        </div>
    );
};

export default SubscriptionPage;
