import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from 'react';

type Language = 'bn' | 'en' | 'hi';

interface Translations {
    [key: string]: {
        [key: string]: string;
    };
}

const translations: Translations = {
    bn: {
        dashboard: 'ড্যাশবোর্ড',
        employee: 'কর্মচারী',
        memo: 'মেমো',
        accounts: 'হিসাব',
        settings: 'সেটিংস',
        logout: 'লগআউট',
        online: 'অনলাইন',
        offline: 'অফলাইন',
        trial_msg: 'আপনার ট্রায়ালের',
        days_left: 'দিন বাকি আছে',
        upgrade_now: 'এখনই আপগ্রেড করুন',
        // Cash Memo
        create_memo: 'ক্যাশ মেমো তৈরি করুন',
        date: 'তারিখ',
        customer_name: 'ক্রেতার নাম',
        address: 'ঠিকানা',
        item_no: 'নং',
        article: 'আর্টিকেল',
        description: 'বিবরণ',
        quantity: 'পরিমাণ',
        rate: 'দর',
        amount: 'টাকা',
        total: 'মোট',
        advance: 'জমা/অগ্রিম',
        due: 'বাকি',
        in_words: 'কথায়',
        print: 'প্রিন্ট করুন',
        download_pdf: 'PDF ডাউনলোড',
        add_item: 'Add Item',
        template_manage: 'টেমপ্লেট ম্যানেজ করুন',
        template_hide: 'টেমপ্লেট লুকান',
        save: 'সেভ করুন',
        // Daily Accounts
        income_accounts: 'আয়ের হিসাব',
        expense_accounts: 'ব্যয়ের হিসাব',
        income: 'আয়',
        expense: 'ব্যয়',
        add_more_items: 'আরও আইটেম যোগ করুন',
        save_income: 'আয় সেভ করুন',
        save_expense: 'ব্যয় সেভ করুন',
        from: 'থেকে',
        to: 'পর্যন্ত',
        report_print: 'প্রিন্ট',
        no_data: 'কোন তথ্য নেই',
        net_balance: 'অবশিষ্ট',
        // Settings
        settings_title: 'ক্যাশ মেমোর তথ্য',
        proprietor: 'প্রোপ্রাইটারের নাম',
        mobile: 'মোবাইল নম্বর',
        slogan: 'স্লোগান/ব্যবসার বর্ণনা',
        save_info: 'তথ্য সেভ করুন',
        // ID Card & Portal
        id_card_title: 'আইডি কার্ড',
        scan_me: 'স্ক্যান মি',
        holder_sign: 'ধারক',
        authority_sign: 'কর্তৃপক্ষ',
        secured_by: 'ডিজিটাল খাতা দ্বারা সুরক্ষিত',
        id_no: 'আইডি নং',
        issued: 'ইস্যু',
        blood: 'রক্ত',
        status: 'অবস্থা',
        active: 'সক্রিয়',
        view_id_card: 'আইডি কার্ড দেখুন',
        download_report: 'রিপোর্ট ও ডাউনলোড',
        security_settings: 'নিরাপত্তা সেটিংস',
        bio_login: 'ফিঙ্গারপ্রিন্ট লগইন',
        bio_active: 'বর্তমানে চালু আছে',
        bio_inactive: 'লগইন সহজ করতে চালু করুন',
        recent_work: 'সাম্প্রতিক কাজ',
        total_work: 'মোট কাজ',
        total_fitting: 'মোট ফিটিং',
        payable: 'পাওনা',
        due_amount: 'দেনা',
        work_list: 'কাজের তালিকা',
        profile: 'প্রোফাইল',
        download_png: 'PNG ডাউনলোড',
        download_btn_pdf: 'PDF ডাউনলোড',
        see_more: 'আরও দেখুন',
    },
    en: {
        dashboard: 'Dashboard',
        employee: 'Employees',
        memo: 'Cash Memo',
        accounts: 'Accounts',
        settings: 'Settings',
        logout: 'Logout',
        online: 'Online',
        offline: 'Offline',
        trial_msg: 'Your trial has',
        days_left: 'days left',
        upgrade_now: 'Upgrade Now',
        // Cash Memo
        create_memo: 'Create Cash Memo',
        date: 'Date',
        customer_name: 'Customer Name',
        address: 'Address',
        item_no: 'No',
        article: 'Article',
        description: 'Description',
        quantity: 'Qty',
        rate: 'Rate',
        amount: 'Amount',
        total: 'Total',
        advance: 'Advance',
        due: 'Due',
        in_words: 'In Words',
        print: 'Print',
        download_pdf: 'Download PDF',
        add_item: 'Add Item',
        template_manage: 'Manage Templates',
        template_hide: 'Hide Templates',
        save: 'Save',
        // Daily Accounts
        income_accounts: 'Income Accounts',
        expense_accounts: 'Expense Accounts',
        income: 'Income',
        expense: 'Expense',
        add_more_items: 'Add More Items',
        save_income: 'Save Income',
        save_expense: 'Save Expense',
        from: 'From',
        to: 'To',
        report_print: 'Print',
        no_data: 'No Data',
        net_balance: 'Balance',
        // Settings
        settings_title: 'Cash Memo Info',
        proprietor: 'Proprietor Name',
        mobile: 'Mobile Number',
        slogan: 'Slogan/Description',
        save_info: 'Save Info',
        // ID Card & Portal
        id_card_title: 'IDENTITY CARD',
        scan_me: 'SCAN ME',
        holder_sign: 'HOLDER',
        authority_sign: 'AUTHORITY',
        secured_by: 'SECURED BY DIGITAL KHATA',
        id_no: 'ID NO',
        issued: 'ISSUED',
        blood: 'BLOOD',
        status: 'STATUS',
        active: 'ACTIVE',
        view_id_card: 'View ID Card',
        download_report: 'Report & Download',
        security_settings: 'Security Settings',
        bio_login: 'Fingerprint Login',
        bio_active: 'Currently Active',
        bio_inactive: 'Enable for easier login',
        recent_work: 'Recent Work',
        total_work: 'Total Work',
        total_fitting: 'Total Fitting',
        payable: 'Receivable',
        due_amount: 'Payable',
        work_list: 'Work List',
        profile: 'Profile',
        download_png: 'Download PNG',
        download_btn_pdf: 'Download PDF',
        see_more: 'See More',
    },
    hi: {
        dashboard: 'डैशबोर्ड',
        employee: 'कर्मचारी',
        memo: 'मेमो',
        accounts: 'खाते',
        settings: 'सेटिंग्स',
        logout: 'लॉग आउट',
        online: 'ऑनलाइन',
        offline: 'ऑफलाइन',
        trial_msg: 'आपका परीक्षण',
        days_left: 'दिन शेष',
        upgrade_now: 'अभी अपग्रेड करें',
        // Cash Memo
        create_memo: 'मेमो बनाएं',
        date: 'दिनांक',
        customer_name: 'ग्राहक का नाम',
        address: 'पता',
        item_no: 'सं.',
        article: 'आर्टिकल',
        description: 'विवरण',
        quantity: 'मात्रा',
        rate: 'दर',
        amount: 'राशि',
        total: 'कुल',
        advance: 'अग्रिम',
        due: 'बकाया',
        in_words: 'शब्दों में',
        print: 'प्रिंट',
        download_pdf: 'पीडीएफ डाउनलोड',
        add_item: 'आइटम जोड़ें',
        template_manage: 'टेम्पलेट प्रबंधित',
        template_hide: 'टेम्पलेट छुपाएं',
        save: 'सहेजें',
        // Daily Accounts
        income_accounts: 'आय खाते',
        expense_accounts: 'व्यय खाते',
        income: 'आय',
        expense: 'व्यय',
        add_more_items: 'और आइटम जोड़ें',
        save_income: 'आय सहेजें',
        save_expense: 'व्यय सहेजें',
        from: 'से',
        to: 'तक',
        report_print: 'प्रिंट',
        no_data: 'कोई डेटा नहीं',
        net_balance: 'शेष राशि',
        // Settings
        settings_title: 'मेमो जानकारी',
        proprietor: 'मालिक का नाम',
        mobile: 'मोबाइल नंबर',
        slogan: 'स्लोगन/विवरण',
        save_info: 'जानकारी सहेजें',
        // ID Card & Portal (Partial Hindi Support)
        id_card_title: 'पहचान पत्र',
        scan_me: 'स्कैन करें',
        holder_sign: 'धारक',
        authority_sign: 'प्राधिकरण',
        secured_by: 'डिजिटल खाता द्वारा सुरक्षित',
        id_no: 'आईडी नंबर',
        issued: 'जारी',
        blood: 'रक्त',
        status: 'स्थिति',
        active: 'सक्रिय',
        view_id_card: 'आईडी कार्ड देखें',
        download_report: 'रिपोर्ट डाउनलोड',
        security_settings: 'सुरक्षा सेटिंग्स',
        bio_login: 'फिंगरप्रिंट लॉगिन',
        bio_active: 'वर्तमान में सक्रिय',
        bio_inactive: 'सक्षम करें',
        recent_work: 'हाल का काम',
        total_work: 'कुल काम',
        total_fitting: 'कुल फिटिंग',
        payable: 'प्राप्य',
        due_amount: 'देय',
        work_list: 'कार्य सूची',
        profile: 'प्रोफाइल',
        download_png: 'PNG डाउनलोड',
        download_btn_pdf: 'PDF डाउनलोड',
        see_more: 'और देखें',
    }
};

interface LanguageContextType {
    language: Language;
    toggleLanguage: () => void;
    t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [language, setLanguage] = useState<Language>('bn');

    useEffect(() => {
        const savedLang = localStorage.getItem('app_language') as Language;
        if (savedLang) {
            setLanguage(savedLang);
        }
    }, []);

    const toggleLanguage = useCallback(() => {
        setLanguage(prev => {
            const nextLang = prev === 'bn' ? 'en' : (prev === 'en' ? 'hi' : 'bn');
            localStorage.setItem('app_language', nextLang);
            return nextLang;
        });
    }, []);

    const t = useCallback((key: string) => {
        return translations[language]?.[key] || key;
    }, [language]);

    const value = useMemo(() => ({
        language, toggleLanguage, t
    }), [language, toggleLanguage, t]);

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
};