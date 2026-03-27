
import { MemoItem, UserData } from '../../types';
import { numberToWordsBengali, numberToWordsHindi } from '../formatters';
import { formatNumber, formatPrice, formatFullDate } from './common';

export const getCashMemoHTML = (
    userData: UserData | null,
    date: string,
    customerName: string,
    customerAddress: string,
    customerContact: string,
    items: MemoItem[],
    total: number,
    advance: number,
    due: number,
    language: string,
    t: (key: string) => string,
    memoNo: number | string = 1
) => {
    const numberToWords = language === 'bn' ? numberToWordsBengali : (language === 'hi' ? numberToWordsHindi : (num: number) => num.toString());

    // Generate Item Rows
    const itemRows = items.map((item, index) => {
        const hasData = item.description || item.quantity > 0 || item.article;
        
        return `
            <tr style="height: 40px; border-bottom: 1px solid #e2e8f0;">
                <td style="text-align: center; vertical-align: middle; color: #ef4444; font-weight: bold; border-right: 1px solid #e2e8f0;">${hasData ? formatNumber(index + 1, language) : ''}</td>
                <td style="text-align: center; vertical-align: middle; font-weight: 600; color: #4b5563; border-right: 1px solid #e2e8f0; font-size: 13px;">${item.article || ''}</td>
                <td style="text-align: left; vertical-align: middle; padding-left: 10px; color: #1e3a8a; font-weight: bold; border-right: 1px solid #e2e8f0;">${item.description}</td>
                <td style="text-align: center; vertical-align: middle; color: #10b981; font-weight: bold; border-right: 1px solid #e2e8f0;">${item.quantity > 0 ? formatNumber(item.quantity, language) : ''}</td>
                <td style="text-align: center; vertical-align: middle; color: #f59e0b; font-weight: bold; border-right: 1px solid #e2e8f0;">${item.rate > 0 ? formatPrice(item.rate, language) : ''}</td>
                <td style="text-align: center; vertical-align: middle; color: #991b1b; font-weight: bold;">${item.quantity > 0 && item.rate > 0 ? formatPrice(item.quantity * item.rate, language) : ''}</td>
            </tr>
        `;
    }).join('');

    // Fill empty rows
    let emptyRows = '';
    const minRows = 10;
    const filledRows = items.length;
    for (let i = 0; i < Math.max(0, minRows - filledRows); i++) {
        emptyRows += `<tr style="height: 40px; border-bottom: 1px solid #e2e8f0;">
            <td style="border-right: 1px solid #e2e8f0;"></td>
            <td style="border-right: 1px solid #e2e8f0;"></td>
            <td style="border-right: 1px solid #e2e8f0;"></td>
            <td style="border-right: 1px solid #e2e8f0;"></td>
            <td style="border-right: 1px solid #e2e8f0;"></td>
            <td></td>
        </tr>`;
    }

    const factoryName = userData?.factoryName || 'ফ্যাক্টরি নাম';
    const proprietor = userData?.proprietorName || 'প্রোপ্রাইটার';
    const mobile = userData?.proprietorMobile || 'মোবাইলঃ';
    const address = userData?.address || 'ঠিকানা';
    const memoHeaderTxt = userData?.memoHeaderText || 'বিসমিল্লাহির রাহমানির রাহিম';
    const slogan = userData?.slogan || 'এখানে সকল প্রকার পণ্য পাওয়া যায়';
    const logoUrl = userData?.logoUrl;

    return `
    <div style="font-family: 'Hind Siliguri', sans-serif; width: 794px; min-height: 1123px; background: #fff; margin: 0 auto; overflow: hidden; display: flex; flex-direction: column; position: relative; border: 1px solid #eee;">
        
        <!-- Header Section (Center Aligned Text, Logo Left) -->
        <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #1e3a8a 100%); color: white; padding: 25px 40px; text-align: center; position: relative; overflow: hidden; min-height: 140px; display: flex; align-items: center; justify-content: center;">
            <div style="position: absolute; inset: 0; background-image: radial-gradient(circle at 2px 2px, rgba(255,255,255,0.1) 1px, transparent 0); background-size: 20px 20px; pointer-events: none;"></div>
            
            ${logoUrl ? `
            <div style="position: absolute; left: 40px; top: 50%; transform: translateY(-50%); background: white; padding: 5px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.2); z-index: 10;">
                <img src="${logoUrl}" style="width: 80px; height: 80px; object-fit: contain;" />
            </div>` : ''}

            <div style="position: relative; z-index: 10; width: 100%;">
                <div style="font-size: 14px; margin-bottom: 6px; opacity: 0.9; letter-spacing: 1px; font-weight: 500;">${memoHeaderTxt}</div>
                <h1 style="font-size: 40px; font-weight: 900; margin: 0; letter-spacing: 1px; text-shadow: 2px 2px 4px rgba(0,0,0,0.2); line-height: 1.1;">${factoryName}</h1>
                <div style="font-size: 18px; margin: 6px 0; font-weight: 600;">প্রোঃ ${proprietor}, মোবাইলঃ ${mobile}</div>
                
                <div style="display: inline-block; background: rgba(255,255,255,0.15); padding: 4px 20px; border-radius: 50px; font-weight: bold; font-size: 13px; margin: 4px 0; border: 1px solid rgba(255,255,255,0.2);">
                    ${slogan}
                </div>
                
                <div style="font-size: 15px; margin-top: 4px; opacity: 0.95;">${address}</div>
            </div>
        </div>

        <!-- Customer Info Section -->
        <div style="padding: 30px 40px; display: flex; justify-content: space-between; align-items: flex-start; position: relative; z-index: 10; background: #fcfcfc;">
            <div style="flex: 1.2;">
                <div style="margin-bottom: 12px; display: flex; align-items: center;">
                    <span style="font-weight: 800; color: #111827; font-size: 20px; min-width: 100px;">ক্রেতার নামঃ</span>
                    <span style="border-bottom: 2px solid #e5e7eb; flex-grow: 1; padding-bottom: 3px; font-size: 20px; font-weight: 700; color: #1e40af; margin-left: 5px;">${customerName || '................................................'}</span>
                </div>
                <div style="display: flex; align-items: center;">
                    <span style="font-weight: 800; color: #111827; font-size: 18px; min-width: 100px;">ঠিকানাঃ</span>
                    <span style="border-bottom: 2px solid #e5e7eb; flex-grow: 1; padding-bottom: 3px; font-size: 18px; font-weight: 600; color: #374151; margin-left: 5px;">${customerAddress} ${customerContact ? `(${customerContact})` : ''}</span>
                </div>
            </div>
            <div style="margin-left: 30px; text-align: right; flex: 0.8;">
                <div style="display: flex; align-items: center; justify-content: flex-end; margin-bottom: 10px;">
                    <span style="font-weight: 800; color: #111827; font-size: 18px; margin-right: 10px;">তারিখঃ</span>
                    <span style="background: #f3f4f6; padding: 5px 15px; border-radius: 8px; font-size: 18px; font-weight: 700; color: #111827; border: 1px solid #e5e7eb; min-width: 130px; text-align: center;">${formatFullDate(date, language)}</span>
                </div>
                <div style="display: flex; align-items: center; justify-content: flex-end;">
                    <span style="font-weight: 800; color: #111827; font-size: 18px; margin-right: 10px;">মেমো নংঃ</span>
                    <span style="background: #fef2f2; padding: 5px 15px; border-radius: 8px; font-size: 18px; font-weight: 900; color: #ef4444; border: 1px solid #fee2e2; min-width: 130px; text-align: center;">#${formatNumber(memoNo, language)}</span>
                </div>
            </div>
        </div>

        <!-- Table -->
        <div style="padding: 0 40px; flex-grow: 1; position: relative; background: #fff;">
            <!-- Watermark -->
            <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 60px; font-weight: 900; color: #f1f5f9; text-transform: uppercase; white-space: nowrap; pointer-events: none; z-index: 0; opacity: 0.5;">
                ${factoryName}
            </div>
            
            <table style="width: 100%; border-collapse: collapse; position: relative; z-index: 1; border: 2px solid #e2e8f0;">
                <thead>
                    <tr style="height: 50px; text-align: center;">
                        <th style="color: #ef4444; background-color: #fef2f2; font-weight: 900; border: 1px solid #e2e8f0; width: 50px; vertical-align: middle;">নং</th>
                        <th style="color: #4b5563; background-color: #f3f4f6; font-weight: 900; border: 1px solid #e2e8f0; width: 120px; vertical-align: middle;">আর্টিকেল</th>
                        <th style="color: #1e40af; background-color: #eff6ff; font-weight: 900; border: 1px solid #e2e8f0; text-align: left; padding-left: 15px; vertical-align: middle;">বিবরণ</th>
                        <th style="color: #10b981; background-color: #ecfdf5; font-weight: 900; border: 1px solid #e2e8f0; width: 80px; vertical-align: middle;">পরিমাণ</th>
                        <th style="color: #f59e0b; background-color: #fffbeb; font-weight: 900; border: 1px solid #e2e8f0; width: 100px; vertical-align: middle;">দর</th>
                        <th style="color: #991b1b; background-color: #fef2f2; font-weight: 900; border: 1px solid #e2e8f0; width: 120px; vertical-align: middle;">টাকা</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemRows}
                    ${emptyRows}
                </tbody>
            </table>
        </div>

        <!-- Summary Section -->
        <div style="padding: 20px 40px; display: flex; justify-content: flex-end; gap: 15px; background: #fff;">
            <div style="width: 160px; border-radius: 12px; overflow: hidden; border: 2px solid #dcfce7;">
                <div style="background-color: #dcfce7; color: #166534; font-weight: 900; text-align: center; padding: 4px; font-size: 13px;">মোট</div>
                <div style="background-color: #fff; color: #15803d; font-weight: 900; text-align: center; padding: 10px; font-size: 22px;">${formatPrice(total, language)}</div>
            </div>
            
            <div style="width: 160px; border-radius: 12px; overflow: hidden; border: 2px solid #fee2e2;">
                <div style="background-color: #fee2e2; color: #991b1b; font-weight: 900; text-align: center; padding: 4px; font-size: 13px;">জমা/অগ্রিম</div>
                <div style="background-color: #fff; color: #b91c1c; font-weight: 900; text-align: center; padding: 10px; font-size: 22px;">${formatPrice(advance, language)}</div>
            </div>
            
            <div style="width: 160px; border-radius: 12px; overflow: hidden; border: 2px solid #dbeafe;">
                <div style="background-color: #dbeafe; color: #1e40af; font-weight: 900; text-align: center; padding: 4px; font-size: 13px;">বাকি</div>
                <div style="background-color: #fff; color: #1d4ed8; font-weight: 900; text-align: center; padding: 10px; font-size: 22px;">${formatPrice(due, language)}</div>
            </div>
        </div>

        <!-- In Words Section -->
        <div style="margin: 5px 40px; padding: 12px 20px; background: #f8fafc; border-left: 6px solid #3b82f6; border-radius: 8px;">
            <span style="font-weight: 900; color: #1e293b; font-size: 17px;">কথায়ঃ</span>
            <span style="font-weight: 700; color: #334155; font-size: 17px; margin-left: 10px;">${numberToWords(Math.round(total))} টাকা মাত্র।</span>
        </div>

        <!-- Footer Messages & Signatures -->
        <div style="padding: 20px 40px; text-align: center; background: #fff;">
            <div style="background: #f1f5f9; padding: 6px 30px; display: inline-block; border-radius: 8px; font-weight: 900; color: #475569; margin-bottom: 45px; font-size: 14px;">
                ধন্যবাদ আবার আসবেন
            </div>

            <div style="display: flex; justify-content: space-between; margin-top: 10px;">
                <div style="text-align: center;">
                    <div style="margin-bottom: 8px; min-height: 20px;"></div>
                    <div style="border-top: 2px solid #334155; width: 180px; padding-top: 8px; font-weight: 900; color: #1e293b; font-size: 15px;">ক্রেতার স্বাক্ষর</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-weight: 800; margin-bottom: 5px; color: #1e3a8a; font-size: 16px;">${proprietor}</div>
                    <div style="border-top: 2px solid #334155; width: 180px; padding-top: 8px; font-weight: 900; color: #1e293b; font-size: 15px;">বিক্রেতার স্বাক্ষর</div>
                </div>
            </div>
        </div>

        <div style="text-align: center; padding-bottom: 15px; font-size: 11px; color: #1f2937; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; opacity: 0.8;">
            Security by Digital Khata
        </div>
    </div>
    `;
};
