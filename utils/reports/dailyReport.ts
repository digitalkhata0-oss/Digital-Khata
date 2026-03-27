
import { DailyRecord, UserData } from '../../types';
import { formatNumber, formatPrice, formatFullDate } from './common';

export const getDailyReportHTML = (
    userData: UserData | null,
    startDate: string,
    endDate: string,
    records: DailyRecord[],
    totals: { totalIncome: number; totalExpense: number; netBalance: number },
    language: string,
    t: (key: string) => string
) => {
    const factoryName = userData?.factoryName || 'ডিজিটাল খাতা';
    const address = userData?.address || 'ঠিকানা';
    const reportTitle = "দৈনিক আয় ও ব্যয়ের হিসাব বিবরণী";
    const dateRange = startDate === endDate 
        ? `তারিখ: ${formatFullDate(startDate, language)}` 
        : `তারিখ: ${formatFullDate(startDate, language)} হতে ${formatFullDate(endDate, language)}`;
    const logoUrl = userData?.logoUrl;

    const incomeRecords = records.filter(r => r.type === 'income');
    const expenseRecords = records.filter(r => r.type === 'expense');

    const minRows = 12;
    const maxRows = Math.max(incomeRecords.length, expenseRecords.length, minRows);

    const generateRow = (rec: DailyRecord | undefined, index: number, isIncome: boolean) => {
        if (rec) {
            return `
                <tr style="height: 35px;">
                    <td style="border: 1px solid #cbd5e1; text-align: center; vertical-align: middle; font-weight: bold; width: 40px; color: #64748b;">${formatNumber(index + 1, language)}</td>
                    <td style="border: 1px solid #cbd5e1; padding-left: 8px; text-align: left; vertical-align: middle; font-weight: 500; color: #1e293b;">${rec.description}</td>
                    <td style="border: 1px solid #cbd5e1; text-align: right; vertical-align: middle; padding-right: 8px; font-weight: bold; width: 80px; color: ${isIncome ? '#166534' : '#991b1b'};">${formatPrice(rec.amount, language)}</td>
                </tr>
            `;
        } else {
            return `
                <tr style="height: 35px;">
                    <td style="border: 1px solid #e2e8f0;"></td>
                    <td style="border: 1px solid #e2e8f0;"></td>
                    <td style="border: 1px solid #e2e8f0;"></td>
                </tr>
            `;
        }
    };

    let incomeRowsHTML = '';
    let expenseRowsHTML = '';

    for (let i = 0; i < maxRows; i++) {
        incomeRowsHTML += generateRow(incomeRecords[i], i, true);
        expenseRowsHTML += generateRow(expenseRecords[i], i, false);
    }

    return `
    <div style="font-family: 'Hind Siliguri', sans-serif; width: 794px; min-height: 1123px; background: #fff; margin: 0 auto; display: flex; flex-direction: column; position: relative; padding: 40px;">
        
        <!-- Watermark -->
        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 80px; font-weight: 900; color: #f1f5f9; text-transform: uppercase; white-space: nowrap; pointer-events: none; z-index: 0; opacity: 0.4;">
            Digital Khata
        </div>

        <!-- Header (Center Aligned Text, Logo Left) -->
        <div style="text-align: center; margin-bottom: 30px; position: relative; z-index: 10; min-height: 100px; display: flex; align-items: center; justify-content: center;">
            ${logoUrl ? `
            <div style="position: absolute; left: 0; top: 50%; transform: translateY(-50%);">
                <img src="${logoUrl}" style="width: 80px; height: 80px; object-fit: contain;" />
            </div>` : ''}
            <div style="width: 100%;">
                <h1 style="font-size: 32px; font-weight: 900; margin: 0; color: #000;">${factoryName}</h1>
                <p style="font-size: 14px; margin: 2px 0 10px 0; color: #4b5563;">${address}</p>
                
                <div style="display: inline-block; background: #000; color: #fff; padding: 8px 25px; border-radius: 50px; font-size: 16px; font-weight: bold; margin-bottom: 8px;">
                    ${reportTitle}
                </div>
                <div style="font-size: 14px; font-weight: 600; color: #374151;">${dateRange}</div>
            </div>
        </div>
        <div style="border-bottom: 2px solid #000; margin-top: 5px; margin-bottom: 20px; width: 100%;"></div>

        <!-- Tables Container -->
        <div style="display: flex; gap: 20px; position: relative; z-index: 10; align-items: flex-start;">
            
            <!-- Income Table (Left) -->
            <div style="flex: 1;">
                <div style="text-align: center; border: 1px solid #22c55e; border-bottom: none; border-radius: 8px 8px 0 0; padding: 8px; background: #f0fdf4;">
                    <h3 style="margin: 0; color: #166534; font-size: 16px;">আয়ের হিসাব</h3>
                </div>
                <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                    <thead>
                        <tr style="background-color: #dcfce7; height: 35px;">
                            <th style="border: 1px solid #86efac; color: #14532d; width: 40px; text-align: center; vertical-align: middle;">নং</th>
                            <th style="border: 1px solid #86efac; color: #14532d; text-align: left; padding-left: 8px; vertical-align: middle;">বিবরণ</th>
                            <th style="border: 1px solid #86efac; color: #14532d; text-align: right; padding-right: 8px; width: 80px; vertical-align: middle;">টাকা</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${incomeRowsHTML}
                    </tbody>
                </table>
            </div>

            <!-- Expense Table (Right) -->
            <div style="flex: 1;">
                <div style="text-align: center; border: 1px solid #ef4444; border-bottom: none; border-radius: 8px 8px 0 0; padding: 8px; background: #fef2f2;">
                    <h3 style="margin: 0; color: #991b1b; font-size: 16px;">ব্যয়ের হিসাব</h3>
                </div>
                <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                    <thead>
                        <tr style="background-color: #fee2e2; height: 35px;">
                            <th style="border: 1px solid #fca5a5; color: #7f1d1d; width: 40px; text-align: center; vertical-align: middle;">নং</th>
                            <th style="border: 1px solid #fca5a5; color: #7f1d1d; text-align: left; padding-left: 8px; vertical-align: middle;">বিবরণ</th>
                            <th style="border: 1px solid #fca5a5; color: #7f1d1d; text-align: right; padding-right: 8px; width: 80px; vertical-align: middle;">টাকা</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${expenseRowsHTML}
                    </tbody>
                </table>
            </div>

        </div>

        <!-- Summary Boxes -->
        <div style="display: flex; gap: 20px; margin-top: 30px; position: relative; z-index: 10;">
            
            <!-- Total Income -->
            <div style="flex: 1; border: 2px solid #22c55e; border-radius: 12px; overflow: hidden;">
                <div style="background: #f0fdf4; padding: 8px; text-align: center; border-bottom: 1px solid #bbf7d0;">
                    <span style="color: #15803d; font-weight: bold; font-size: 14px;">মোট আয়</span>
                </div>
                <div style="padding: 15px; text-align: center; background: #fff;">
                    <span style="font-size: 24px; font-weight: 900; color: #000;">${formatPrice(totals.totalIncome, language)}</span>
                </div>
            </div>

            <!-- Total Expense -->
            <div style="flex: 1; border: 2px solid #ef4444; border-radius: 12px; overflow: hidden;">
                <div style="background: #fef2f2; padding: 8px; text-align: center; border-bottom: 1px solid #fecaca;">
                    <span style="color: #b91c1c; font-weight: bold; font-size: 14px;">মোট ব্যয়</span>
                </div>
                <div style="padding: 15px; text-align: center; background: #fff;">
                    <span style="font-size: 24px; font-weight: 900; color: #000;">${formatPrice(totals.totalExpense, language)}</span>
                </div>
            </div>

            <!-- Net Balance -->
            <div style="flex: 1; border: 2px solid #3b82f6; border-radius: 12px; overflow: hidden;">
                <div style="background: #eff6ff; padding: 8px; text-align: center; border-bottom: 1px solid #bfdbfe;">
                    <span style="color: #1e40af; font-weight: bold; font-size: 14px;">অবশিষ্ট (ব্যালেন্স)</span>
                </div>
                <div style="padding: 15px; text-align: center; background: #fff;">
                    <span style="font-size: 24px; font-weight: 900; color: #000;">${formatPrice(totals.netBalance, language)}</span>
                </div>
            </div>

        </div>

        <!-- Footer -->
        <div style="margin-top: auto; text-align: center; opacity: 0.3;">
            <div style="font-size: 40px; font-weight: 900; color: #e5e7eb; letter-spacing: 2px; text-transform: uppercase;">Digital Khata</div>
        </div>
        
        <div style="border-top: 1px dashed #9ca3af; margin-top: 20px; padding-top: 10px; text-align: center; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #1f2937; opacity: 0.8;">
            Security by Digital Khata
        </div>

    </div>
    `;
};
