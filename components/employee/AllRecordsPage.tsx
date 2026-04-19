
import React, { useState, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { WorkRecord } from '../../types';
import { EditWorkModal } from '../modals/EditWorkModal';
import { generateWorkReportPDF } from '../../utils/pdfUtils';
import { RecordsHeader } from './all-records/RecordsHeader';
import { RecordsListMobile } from './all-records/RecordsListMobile';
import { RecordsTable } from './all-records/RecordsTable';
import { useLanguage } from '../../contexts/LanguageContext';
import { getWorkReportHTML } from '../../utils/reports/workReport';
import { toBengaliNumber } from '../../utils/formatters';

interface AllRecordsPageProps {
    filterDesignation?: string;
}

const AllRecordsPage: React.FC<AllRecordsPageProps> = ({ filterDesignation }) => {
    const { workRecords, employees, deleteWorkRecord, userData } = useData();
    const { language } = useLanguage();
    const [editingRecord, setEditingRecord] = useState<WorkRecord | null>(null);
    
    // Date Range State
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    
    const [startDate, setStartDate] = useState(firstDay.toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);

    // Filter Records (Sorted by Date Descending, then by Creation Time Descending)
    const filteredRecords = useMemo(() => {
        return workRecords.filter(rec => {
            const dateMatch = rec.date >= startDate && rec.date <= endDate;
            if (!dateMatch) return false;
            
            if (filterDesignation) {
                const employee = employees.find(e => e.id === rec.employeeId);
                return employee?.designation === filterDesignation;
            }
            return true;
        }).sort((a, b) => {
            // First sort by Date (Newest first)
            const dateDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
            if (dateDiff !== 0) return dateDiff;
            
            // If date is same, sort by CreatedAt (Newest first)
            const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return timeB - timeA;
        });
    }, [workRecords, startDate, endDate, filterDesignation, employees]);

    const handleDelete = async (id: string) => {
        if(window.confirm('এই কাজের হিসাব ডিলিট করতে চান?')) {
            await deleteWorkRecord(id);
        }
    };

    const formatDateForReport = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    const handleDownloadReport = async () => {
        if (userData) {
            try {
                // Generate title
                const titleSuffix = `${formatDateForReport(startDate)} - ${formatDateForReport(endDate)}`;
                
                // Generate the HTML report content
                const html = getWorkReportHTML(filteredRecords, userData, titleSuffix, language);
                
                // Inject into hidden container
                const container = document.getElementById('pdf-content-template');
                if (container) {
                    container.innerHTML = html;
                    // Trigger PDF generation (this will capture the container content)
                    await generateWorkReportPDF(`${startDate}_to_${endDate}`);
                    // Clear container
                    container.innerHTML = '';
                }
            } catch (e) {
                console.error(e);
                alert('PDF তৈরি করা যায়নি।');
            }
        }
    };

    const exportToCSV = () => {
        if (filteredRecords.length === 0) {
            alert('ডাউনলোড করার মতো কোনো তথ্য নেই।');
            return;
        }

        const headers = ['তারিখ', 'কর্মচারীর নাম', 'কাজের বিবরণ', 'কাজের পরিমাণ', 'কাজের রেট', 'ফিটিং পরিমাণ', 'ফিটিং রেট', 'মোট বিল', 'খরচ'];

        const rows = filteredRecords.map(rec => {
            const total = ((rec.quantity || 0) * (rec.ratePerPair || 0)) + ((rec.fittingQuantity || 0) * (rec.fittingRate || 0));
            const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
            
            return [
                escape(rec.date),
                escape(rec.employeeName),
                escape(rec.workCategoryName),
                rec.quantity || 0,
                rec.ratePerPair || 0,
                rec.fittingQuantity || 0,
                rec.fittingRate || 0,
                total.toFixed(2),
                rec.expense || 0
            ].join(',');
        });

        const csvContent = "\uFEFF" + [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `work_records_${startDate}_to_${endDate}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: '2-digit' });
    };

    return (
        <div className="space-y-4 pb-20">
            {/* Header & Controls */}
            <RecordsHeader 
                recordCount={filteredRecords.length}
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
                onExportCSV={exportToCSV}
                onDownloadPDF={handleDownloadReport}
            />

            {/* Records List - Responsive View */}
            <div>
                {/* Mobile View: Cards */}
                <RecordsListMobile 
                    records={filteredRecords}
                    employees={employees}
                    onEdit={setEditingRecord}
                    onDelete={handleDelete}
                    formatDate={formatDate}
                />

                {/* Desktop View: Table */}
                <RecordsTable 
                    records={filteredRecords}
                    employees={employees}
                    onEdit={setEditingRecord}
                    onDelete={handleDelete}
                    formatDate={formatDate}
                />
            </div>

            {/* Edit Modal */}
            {editingRecord && (
                <EditWorkModal
                    workRecord={editingRecord}
                    onClose={() => setEditingRecord(null)}
                />
            )}
        </div>
    );
};

export default AllRecordsPage;
