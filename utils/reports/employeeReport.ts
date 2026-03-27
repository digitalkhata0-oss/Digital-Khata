
import { Employee, WorkRecord, UserData } from '../../types';
import { formatNumber, formatPrice, formatFullDate } from './common';

// ==========================================
// EMPLOYEE REPORT
// ==========================================
export const getEmployeeReportHTML = (
    employee: Employee,
    records: WorkRecord[],
    userData: UserData | null,
    language: 'bn' | 'en' | 'hi',
    t: (key: string) => string,
    initialBalance?: { qty: number; fitting: number; income: number; expense: number }
) => {
    // Page layout configuration
    const SINGLE_PAGE_MAX_ROWS = 30; 
    const ROWS_PER_FIRST_PAGE = records.length <= SINGLE_PAGE_MAX_ROWS ? records.length : 18;
    const ROWS_PER_SUBSEQUENT_PAGE = 28; 

    // Setup opening balance
    let cumulativeQty = initialBalance?.qty || 0;
    let cumulativeFit = initialBalance?.fitting || 0;
    let cumulativeIncome = initialBalance?.income || 0;
    let cumulativeExpense = initialBalance?.expense || 0;

    // Chunk records for pagination
    const recordChunks: WorkRecord[][] = [];
    
    if (records.length === 0 && cumulativeIncome === 0) {
        recordChunks.push([]);
    } else if (records.length > ROWS_PER_FIRST_PAGE) {
        // Multi-page scenario
        recordChunks.push(records.slice(0, ROWS_PER_FIRST_PAGE));
        let remainingRecords = records.slice(ROWS_PER_FIRST_PAGE);
        while (remainingRecords.length > 0) {
            recordChunks.push(remainingRecords.slice(0, ROWS_PER_SUBSEQUENT_PAGE));
            remainingRecords = remainingRecords.slice(ROWS_PER_SUBSEQUENT_PAGE);
        }
    } else {
        // Single page scenario
        recordChunks.push(records);
    }
    
    const totalPages = recordChunks.length;
    let pagesHtml = '';

    // Background Watermark
    const watermark = `
        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 0; overflow: hidden;">
            <div style="transform: rotate(-45deg); font-size: 80px; font-weight: 900; color: #f3f4f6; text-transform: uppercase; white-space: nowrap; opacity: 0.5;">
                Digital Khata<br/>Digital Khata<br/>Digital Khata
            </div>
        </div>
    `;

    // Process each page
    recordChunks.forEach((chunk, pageIndex) => {
        const broughtForward = {
            qty: cumulativeQty,
            fit: cumulativeFit,
            income: cumulativeIncome,
            expense: cumulativeExpense
        };

        let rowsHtml = '';
        
        // Opening Balance Row
        if (pageIndex === 0) {
            const hasOpening = initialBalance && (initialBalance.qty > 0 || initialBalance.fitting > 0 || initialBalance.income > 0 || initialBalance.expense > 0);
            if (hasOpening && initialBalance) {
                rowsHtml += `
                <tr style="background-color: #fff7ed; color: #9a3412; font-weight: bold; height: 35px; border-bottom: 2px solid #fdba74;">
                    <td colspan="2" style="text-align: right; padding-right: 15px; font-size: 12px; vertical-align: middle;">পূর্বের মোট কাজ ও খরচ (Opening):</td>
                    <td style="text-align: center; vertical-align: middle;">${formatNumber(initialBalance.qty, language)}</td>
                    <td style="text-align: center; vertical-align: middle;">${formatNumber(initialBalance.fitting, language)}</td>
                    <td style="text-align: center; vertical-align: middle;">${formatPrice(initialBalance.income, language)}</td>
                    <td style="text-align: center; vertical-align: middle; color: #dc2626;">${formatPrice(initialBalance.expense, language)}</td>
                </tr>`;
            }
        }
        // Brought Forward Row
        else if (pageIndex > 0) {
            rowsHtml += `
            <tr style="background-color: #fff7ed; color: #9a3412; font-weight: bold; height: 35px; border-bottom: 2px solid #fdba74;">
                <td colspan="2" style="text-align: right; padding-right: 15px; font-size: 12px; vertical-align: middle;">পূর্ব পেজের মোট (B/F):</td>
                <td style="text-align: center; vertical-align: middle;">${formatNumber(broughtForward.qty, language)}</td>
                <td style="text-align: center; vertical-align: middle;">${formatNumber(broughtForward.fit, language)}</td>
                <td style="text-align: center; vertical-align: middle;">${formatPrice(broughtForward.income, language)}</td>
                <td style="text-align: center; vertical-align: middle; color: #dc2626;">${formatPrice(broughtForward.expense, language)}</td>
            </tr>`;
        }

        // Standard Rows
        const chunkRows = chunk.map((rec) => {
            const currentBill = ((rec.quantity || 0) * (rec.ratePerPair || 0)) + ((rec.fittingQuantity || 0) * (rec.fittingRate || 0));
            const currentExp = (rec.expense || 0);
            
            cumulativeQty += (rec.quantity || 0);
            cumulativeFit += (rec.fittingQuantity || 0);
            cumulativeIncome += currentBill;
            cumulativeExpense += currentExp;

            return `
                <tr style="border-bottom: 1px solid #e5e7eb; height: 35px;">
                    <td style="text-align: center; vertical-align: middle; font-weight: 500; color: #374151; font-size: 12px;">${formatFullDate(rec.date, language)}</td>
                    <td style="text-align: left; vertical-align: middle; padding-left: 10px; font-weight: 600; color: #111827; font-size: 12px;">${rec.workCategoryName}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 600; color: #374151; font-size: 13px;">${formatNumber(rec.quantity || 0, language)}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 600; color: #374151; font-size: 13px;">${formatNumber(rec.fittingQuantity || 0, language)}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 700; color: #1f2937; font-size: 13px;">${formatPrice(currentBill, language)}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 700; color: #dc2626; font-size: 13px;">${formatPrice(currentExp, language)}</td>
                </tr>`;
        }).join('');

        // Fill Empty Rows for visuals
        let emptyRows = '';
        if (pageIndex === totalPages - 1 && chunk.length < 5) {
             const rowsNeeded = 5 - chunk.length;
             for(let i=0; i<rowsNeeded; i++) {
                 emptyRows += `
                    <tr style="border-bottom: 1px solid #f9fafb; height: 35px;">
                        <td></td><td></td><td></td><td></td><td></td><td></td>
                    </tr>`;
             }
        }

        rowsHtml += chunkRows + emptyRows;

        // Table Header
        const tableHeaderHtml = `
            <thead>
                <tr style="color: white; height: 40px; font-size: 13px;">
                    <th style="background-color: #10b981; width: 110px; text-align: center; vertical-align: middle;">তারিখ</th>
                    <th style="background-color: #3b82f6; text-align: left; padding-left: 10px; vertical-align: middle;">কাজের নাম</th>
                    <th style="background-color: #f59e0b; width: 60px; text-align: center; vertical-align: middle;">কাজ</th>
                    <th style="background-color: #8b5cf6; width: 60px; text-align: center; vertical-align: middle;">ফিটিং</th>
                    <th style="background-color: #06b6d4; width: 90px; text-align: center; vertical-align: middle;">মোট টাকা</th>
                    <th style="background-color: #ef4444; width: 80px; text-align: center; vertical-align: middle;">খরচ</th>
                </tr>
            </thead>`;
        
        // Footer Row
        const footerLabel = (pageIndex === totalPages - 1) ? 'সর্বমোট (Total):' : 'চলমান মোট (C/F):';
        const tableFooterHtml = `
            <tfoot>
                <tr style="background-color: #f3f4f6; font-weight: 800; color: #111827; height: 40px; border-top: 2px solid #e5e7eb; font-size: 13px;">
                    <td colspan="2" style="text-align: right; padding-right: 20px; vertical-align: middle;">${footerLabel}</td>
                    <td style="text-align: center; vertical-align: middle;">${formatNumber(cumulativeQty, language)}</td>
                    <td style="text-align: center; vertical-align: middle;">${formatNumber(cumulativeFit, language)}</td>
                    <td style="text-align: center; vertical-align: middle;">${formatPrice(cumulativeIncome, language)}</td>
                    <td style="text-align: center; vertical-align: middle; color: #dc2626;">${formatPrice(cumulativeExpense, language)}</td>
                </tr>
            </tfoot>`;
        
        // Balance Box
        const currentNetBalance = cumulativeIncome - cumulativeExpense;
        const balanceLabel = pageIndex === totalPages - 1 
            ? (currentNetBalance >= 0 ? 'মোট পাওনা' : 'মোট দেনা') 
            : 'বর্তমান স্থিতি (চলমান)';
        const balanceColor = currentNetBalance >= 0 ? '#047857' : '#b91c1c'; 
        const bgColor = currentNetBalance >= 0 ? '#ecfdf5' : '#fef2f2';
        const borderColor = currentNetBalance >= 0 ? '#10b981' : '#ef4444';

        const summaryBox = `
            <div style="margin: 20px 40px; padding: 10px 15px; background-color: ${bgColor}; border: 1px solid ${borderColor}; border-radius: 8px; text-align: right; position: relative; z-index: 10; display: flex; justify-content: flex-end; gap: 20px; align-items: center;">
                <span style="font-size: 13px; font-weight: 600; color: #4b5563;">${balanceLabel}:</span>
                <span style="font-size: 18px; font-weight: 800; color: ${balanceColor};">${formatPrice(Math.abs(currentNetBalance), language)} ৳</span>
            </div>
        `;

        let pageHeader = '';

        // Page 1 specific Header - Center Aligned Text, Left Aligned Logo
        if (pageIndex === 0) {
            const logoUrl = userData?.logoUrl;
            pageHeader = `
                <div style="background: linear-gradient(135deg, #7c3aed, #a855f7); padding: 30px 40px; color: white; position: relative; overflow: hidden; text-align: center; min-height: 120px; display: flex; align-items: center; justify-content: center;">
                    
                    ${logoUrl ? `
                    <div style="position: absolute; left: 40px; top: 50%; transform: translateY(-50%); background: white; padding: 5px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); z-index: 10;">
                        <img src="${logoUrl}" style="width: 70px; height: 70px; object-fit: contain;" />
                    </div>` : ''}
                    
                    <div style="z-index: 10; width: 100%;">
                        <h1 style="font-size: 32px; font-weight: 800; margin: 0; line-height: 1.1;">${userData?.factoryName || 'ফ্যাক্টরি নাম'}</h1>
                        <p style="font-size: 14px; margin-top: 4px; opacity: 0.9; font-weight: 500; letter-spacing: 0.5px;">কর্মচারী কাজের রিপোর্ট</p>
                    </div>

                    <div style="position: absolute; top: -20px; left: -20px; width: 150px; height: 150px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
                    <div style="position: absolute; bottom: -40px; right: -20px; width: 200px; height: 200px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
                </div>
                
                <div style="padding: 20px 40px; display: flex; align-items: center; justify-content: center; gap: 20px; position: relative; z-index: 10; border-bottom: 2px solid #f3f4f6; margin-bottom: 20px;">
                     <div style="width: 60px; height: 60px; background: #e0f2fe; border-radius: 50%; display: flex; align-items: center; justify-content: center; overflow: hidden; border: 2px solid #3b82f6;">
                        ${employee.imageUrl ? `<img src="${employee.imageUrl}" style="width:100%; height:100%; object-fit:cover;" />` : `<span style="font-weight:bold; font-size:24px; color:#3b82f6;">?</span>`}
                    </div>
                    <div>
                        <h2 style="font-size: 24px; font-weight: 800; color: #111827; margin: 0; line-height: 1;">${employee.name}</h2>
                        <p style="font-size: 13px; color: #6b7280; margin-top: 2px; font-weight: 600;">${employee.designation}</p>
                    </div>
                </div>`;
        } else {
            // Subsequent Pages Header
            pageHeader = `
                <div style="padding: 20px 40px; border-bottom: 2px solid #f3f4f6; margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h2 style="font-size: 18px; font-weight: 800; color: #1f2937; margin: 0;">${employee.name}</h2>
                            <p style="font-size: 12px; color: #6b7280;">রিপোর্ট চলমান...</p>
                        </div>
                        <span style="font-size: 12px; color: #9ca3af;">পাতা ${formatNumber(pageIndex + 1, language)}</span>
                    </div>
                </div>`;
        }

        const tableContent = `
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; font-family: 'Hind Siliguri', sans-serif;">
                ${tableHeaderHtml}
                <tbody>${rowsHtml}</tbody>
                ${tableFooterHtml}
            </table>`;

        const pageFooter = `
            <div style="margin-top: auto; padding: 15px; text-align: center; font-size: 11px; color: #1f2937; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; opacity: 0.8;">
                Security by Digital Khata
            </div>
        `;

        pagesHtml += `
            <div style="width: 794px; min-height: 1123px; background: white; position: relative; overflow: hidden; display: flex; flex-direction: column; margin-bottom: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                ${watermark}
                ${pageHeader}
                <div style="padding: 0 40px; flex-grow: 1; position: relative; z-index: 10;">
                    ${tableContent}
                </div>
                ${summaryBox}
                ${pageFooter}
            </div>
        `;
    });

    return pagesHtml;
};
