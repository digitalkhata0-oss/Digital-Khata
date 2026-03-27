
import { UserData } from '../../types';
import { toBengaliNumber, toDevanagariNumber } from '../formatters';

export const formatNumber = (num: number | string, language: string) => {
    if (language === 'bn') return toBengaliNumber(num);
    if (language === 'hi') return toDevanagariNumber(num);
    return num.toString();
};

export const formatPrice = (num: number, language: string) => {
    const fixed = Math.round(num).toString();
    if (language === 'bn') return toBengaliNumber(fixed);
    if (language === 'hi') return toDevanagariNumber(fixed);
    return fixed;
};

// Custom Date Formatter for Report (YYYY-MM-DD)
export const formatFullDate = (dateStr: string, language: string) => {
    const date = new Date(dateStr);
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    const formatted = `${y}-${m}-${d}`;
    if (language === 'bn') return toBengaliNumber(formatted);
    return formatted;
};

// Common Header for other reports
export const getCommonHeaderHTML = (userData: UserData | null, title: string, subTitle: string, language: string) => {
    const factoryName = userData?.factoryName || 'Digital Khata';
    const logoUrl = userData?.logoUrl;

    const logoImg = logoUrl 
        ? `<img src="${logoUrl}" style="width: 100%; height: 100%; object-fit: contain; border-radius: 8px;" />` 
        : `<span style="font-size: 30px; font-weight: bold; color: white;">${factoryName.charAt(0)}</span>`;

    return `
    <div style="background: linear-gradient(90deg, #6366f1 0%, #a855f7 100%); color: white; padding: 20px 30px; border-bottom: 5px solid #facc15; display: flex; align-items: center; gap: 20px;">
        <div style="width: 70px; height: 70px; background: rgba(255,255,255,0.2); border-radius: 12px; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,0.3); flex-shrink: 0; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            ${logoImg}
        </div>
        <div style="flex-grow: 1;">
            <div style="font-size: 11px; opacity: 0.9; margin-bottom: 2px;">${userData?.memoHeaderText || 'বিসমিল্লাহির রাহমানির রাহিম'}</div>
            <h1 style="font-size: 26px; font-weight: 800; line-height: 1.1; margin: 0;">${factoryName}</h1>
            <div style="font-size: 13px; font-weight: 600; margin-top: 4px; opacity: 0.95;">${title}</div>
        </div>
        <div style="text-align: right; font-size: 11px; opacity: 0.9; font-weight: 600;">
            ${subTitle}
        </div>
    </div>
    `;
};
