
import { WorkRecord, UserData } from '../../types';
import { formatNumber, formatPrice, formatFullDate } from './common';

export const getWorkReportHTML = (
    records: WorkRecord[],
    userData: UserData | null,
    reportTitleSuffix: string, 
    language: string
) => {
    // Page layout configuration
    const SINGLE_PAGE_MAX_ROWS = 25; 
    const ROWS_PER_FIRST_PAGE = records.length <= SINGLE_PAGE_MAX_ROWS ? records.length : 20;
    const ROWS_PER_SUBSEQUENT_PAGE = 28; 

    const reportTitle = `কাজের রিপোর্ট - ${reportTitleSuffix}`;

    // Setup running totals
    let cumulativeQty = 0;
    let cumulativeFit = 0;
    let cumulativeAmount = 0;
    let cumulativeExpense = 0;

    // Chunk records for pagination
    const recordChunks: WorkRecord[][] = [];
    
    if (records.length === 0) {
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
                Digital Khata
            </div>
        </div>
    `;

    // Process each page
    recordChunks.forEach((chunk, pageIndex) => {
        const broughtForward = {
            qty: cumulativeQty,
            fit: cumulativeFit,
            amount: cumulativeAmount,
            expense: cumulativeExpense
        };

        let rowsHtml = '';
        
        // Brought Forward Row
        if (pageIndex > 0) {
            rowsHtml += `
            <tr style="background-color: #fff7ed; color: #9a3412; font-weight: bold; height: 35px; border-bottom: 2px solid #fdba74;">
                <td colspan="3" style="text-align: right; padding-right: 15px; font-size: 12px; vertical-align: middle;">পূর্ব পেজের মোট (B/F):</td>
                <td style="text-align: center; vertical-align: middle;">${formatNumber(broughtForward.qty, language)}</td>
                <td style="text-align: center; vertical-align: middle;">${formatNumber(broughtForward.fit, language)}</td>
                <td style="text-align: right; padding-right: 8px; vertical-align: middle;">${formatPrice(broughtForward.amount, language)}</td>
                <td style="text-align: right; padding-right: 8px; vertical-align: middle; color: #dc2626;">${formatPrice(broughtForward.expense, language)}</td>
            </tr>`;
        }

        // Standard Rows
        const chunkRows = chunk.map((rec) => {
            const currentBill = ((rec.quantity || 0) * (rec.ratePerPair || 0)) + ((rec.fittingQuantity || 0) * (rec.fittingRate || 0));
            const currentExp = (rec.expense || 0);
            
            cumulativeQty += (rec.quantity || 0);
            cumulativeFit += (rec.fittingQuantity || 0);
            cumulativeAmount += currentBill;
            cumulativeExpense += currentExp;

            return `
                <tr style="border-bottom: 1px solid #e5e7eb; height: 35px;">
                    <td style="text-align: center; vertical-align: middle; font-weight: 500; color: #374151; font-size: 12px;">${formatFullDate(rec.date, language)}</td>
                    <td style="text-align: left; vertical-align: middle; padding-left: 8px; font-weight: 600; color: #111827; font-size: 12px;">${rec.employeeName}</td>
                    <td style="text-align: left; vertical-align: middle; padding-left: 8px; font-weight: 500; color: #4b5563; font-size: 11px;">${rec.workCategoryName}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 600; color: #374151; font-size: 13px;">${formatNumber(rec.quantity || 0, language)}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 600; color: #374151; font-size: 13px;">${formatNumber(rec.fittingQuantity || 0, language)}</td>
                    <td style="text-align: right; padding-right: 8px; vertical-align: middle; font-weight: 700; color: #1f2937; font-size: 13px;">${formatPrice(currentBill, language)}</td>
                    <td style="text-align: right; padding-right: 8px; vertical-align: middle; font-weight: 700; color: #dc2626; font-size: 13px;">${formatPrice(currentExp, language)}</td>
                </tr>`;
        }).join('');

        // Fill Empty Rows
        let emptyRows = '';
        if (pageIndex === totalPages - 1 && chunk.length < 5) {
             const rowsNeeded = 5 - chunk.length;
             for(let i=0; i<rowsNeeded; i++) {
                 emptyRows += `
                    <tr style="border-bottom: 1px solid #f9fafb; height: 35px;">
                        <td></td><td></td><td></td><td></td><td></td><td></td><td></td>
                    </tr>`;
             }
        }

        rowsHtml += chunkRows + emptyRows;

        // Table Header
        const tableHeaderHtml = `
            <thead>
                <tr style="color: white; height: 40px; font-size: 12px;">
                    <th style="background-color: #10b981; width: 85px; text-align: center; vertical-align: middle;">তারিখ</th>
                    <th style="background-color: #3b82f6; text-align: left; padding-left: 8px; vertical-align: middle;">কর্মচারী</th>
                    <th style="background-color: #6366f1; text-align: left; padding-left: 8px; vertical-align: middle;">বিবরণ</th>
                    <th style="background-color: #f59e0b; width: 50px; text-align: center; vertical-align: middle;">কাজ</th>
                    <th style="background-color: #8b5cf6; width: 50px; text-align: center; vertical-align: middle;">ফিটিং</th>
                    <th style="background-color: #06b6d4; width: 75px; text-align: right; padding-right: 8px; vertical-align: middle;">বিল</th>
                    <th style="background-color: #ef4444; width: 65px; text-align: right; padding-right: 8px; vertical-align: middle;">খরচ</th>
                </tr>
            </thead>`;
        
        // Footer Row
        const footerLabel = (pageIndex === totalPages - 1) ? 'সর্বমোট (Total):' : 'চলমান মোট (C/F):';
        const tableFooterHtml = `
            <tfoot>
                <tr style="background-color: #f3f4f6; font-weight: 800; color: #111827; height: 40px; border-top: 2px solid #e5e7eb; font-size: 13px;">
                    <td colspan="3" style="text-align: right; padding-right: 20px; vertical-align: middle;">${footerLabel}</td>
                    <td style="text-align: center; vertical-align: middle;">${formatNumber(cumulativeQty, language)}</td>
                    <td style="text-align: center; vertical-align: middle;">${formatNumber(cumulativeFit, language)}</td>
                    <td style="text-align: right; padding-right: 8px; vertical-align: middle;">${formatPrice(cumulativeAmount, language)}</td>
                    <td style="text-align: right; padding-right: 8px; vertical-align: middle; color: #dc2626;">${formatPrice(cumulativeExpense, language)}</td>
                </tr>
            </tfoot>`;
        
        // Balance Box (Only on last page)
        let summaryBox = '';
        if (pageIndex === totalPages - 1) {
            const currentNetBalance = cumulativeAmount - cumulativeExpense;
            const balanceColor = currentNetBalance >= 0 ? '#047857' : '#b91c1c'; 
            const bgColor = currentNetBalance >= 0 ? '#ecfdf5' : '#fef2f2';
            const borderColor = currentNetBalance >= 0 ? '#10b981' : '#ef4444';

            summaryBox = `
                <div style="margin: 20px 40px; padding: 15px 20px; background-color: ${bgColor}; border: 1px solid ${borderColor}; border-radius: 8px; display: flex; justify-content: flex-end; gap: 40px; align-items: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                    <div style="text-align: right;">
                        <div style="font-size: 12px; color: #4b5563; font-weight: 600;">মোট বিল</div>
                        <div style="font-size: 16px; font-weight: 800; color: #1f2937;">${formatPrice(cumulativeAmount, language)}</div>
                    </div>
                    <div style="width: 1px; height: 30px; background: #d1d5db;"></div>
                    <div style="text-align: right;">
                        <div style="font-size: 12px; color: #ef4444; font-weight: 600;">মোট খরচ</div>
                        <div style="font-size: 16px; font-weight: 800; color: #dc2626;">${formatPrice(cumulativeExpense, language)}</div>
                    </div>
                    <div style="width: 1px; height: 30px; background: #d1d5db;"></div>
                    <div style="text-align: right;">
                        <div style="font-size: 12px; color: ${balanceColor}; font-weight: 600;">নীট পাওনা</div>
                        <div style="font-size: 20px; font-weight: 900; color: ${balanceColor};">${formatPrice(currentNetBalance, language)} ৳</div>
                    </div>
                </div>
            `;
        }

        let pageHeader = '';

        if (pageIndex === 0) {
            const logoUrl = userData?.logoUrl;
            pageHeader = `
                <div style="background: linear-gradient(135deg, #1e3a8a, #2563eb); padding: 30px 40px; color: white; position: relative; overflow: hidden; text-align: center; min-height: 120px; display: flex; align-items: center; justify-content: center;">
                    
                    ${logoUrl ? `
                    <div style="position: absolute; left: 40px; top: 50%; transform: translateY(-50%); background: white; padding: 5px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.2); z-index: 10;">
                        <img src="${logoUrl}" style="width: 70px; height: 70px; object-fit: contain;" />
                    </div>` : ''}
                    
                    <div style="z-index: 10; width: 100%;">
                        <h1 style="font-size: 32px; font-weight: 800; margin: 0; line-height: 1.1;">${userData?.factoryName || 'ফ্যাক্টরি নাম'}</h1>
                        <p style="font-size: 14px; margin-top: 4px; opacity: 0.9; font-weight: 500; letter-spacing: 0.5px;">${userData?.address || ''}</p>
                        <div style="display: inline-block; background: rgba(255,255,255,0.15); padding: 4px 15px; border-radius: 50px; font-weight: bold; font-size: 12px; margin-top: 8px; border: 1px solid rgba(255,255,255,0.2);">
                            ${reportTitle}
                        </div>
                    </div>

                    <div style="position: absolute; top: -20px; left: -20px; width: 150px; height: 150px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
                    <div style="position: absolute; bottom: -40px; right: -20px; width: 200px; height: 200px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
                </div>
                <div style="height: 20px;"></div>`;
        } else {
            pageHeader = `
                <div style="padding: 20px 40px; border-bottom: 2px solid #f3f4f6; margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h2 style="font-size: 16px; font-weight: 800; color: #1f2937; margin: 0;">${reportTitle}</h2>
                            <p style="font-size: 11px; color: #6b7280;">রিপোর্ট চলমান...</p>
                        </div>
                        <span style="font-size: 11px; color: #9ca3af;">পাতা ${formatNumber(pageIndex + 1, language)}</span>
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
            <div style="margin-top: auto; padding: 15px; text-align: center; font-size: 10px; color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">
                Generated by Digital Khata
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
