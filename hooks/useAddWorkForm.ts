import React, { useState, useMemo, FormEvent } from 'react';
import { useData } from '../contexts/DataContext';
import { toBengaliNumber } from '../utils/formatters';

export const useAddWorkForm = (filterDesignation?: string, onWorkAdded?: () => void, preSelectedEmployeeId?: string) => {
    const { employees, categories, addWorkRecord } = useData();
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState(preSelectedEmployeeId || '');

    const filteredEmployees = useMemo(() => {
        if (!filterDesignation) return employees;
        return employees.filter(e => e?.designation === filterDesignation);
    }, [employees, filterDesignation]);

    const effectiveDesignation = useMemo(() => {
        if (filterDesignation) return filterDesignation;
        if (selectedEmployeeId) {
            const emp = employees.find(e => e.id === selectedEmployeeId);
            return emp?.designation;
        }
        return null;
    }, [filterDesignation, selectedEmployeeId, employees]);

    const filteredCategories = useMemo(() => {
        return categories.filter(cat => {
            if (!cat.designation || cat.designation === 'All') return true;
            return cat.designation === effectiveDesignation;
        });
    }, [categories, effectiveDesignation]);

    const showFitting = effectiveDesignation !== 'Upper Man';

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const cat = categories.find(c => c.id === e.target.value);
        if(cat) {
            if (cat.rate !== undefined) {
                const rateInput = document.querySelector('input[name="rate"]') as HTMLInputElement;
                if(rateInput) rateInput.value = cat.rate.toString();
            }
            if (cat.fittingRate !== undefined && showFitting) {
                const fittingRateInput = document.querySelector('input[name="fitting-rate"]') as HTMLInputElement;
                if(fittingRateInput) fittingRateInput.value = cat.fittingRate.toString();
            }
        }
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        const form = e.currentTarget;
        const employeeId = (form.elements.namedItem('employeeId') as HTMLSelectElement).value;
        const workCategoryId = (form.elements.namedItem('categoryId') as HTMLSelectElement).value;
        
        const data = {
            date: (form.elements.namedItem('date') as HTMLInputElement).value,
            employeeId,
            workCategoryId,
            quantity: Number((form.elements.namedItem('quantity') as HTMLInputElement).value) || 0,
            ratePerPair: Number((form.elements.namedItem('rate') as HTMLInputElement).value) || 0,
            fittingQuantity: showFitting ? (Number((form.elements.namedItem('fitting-quantity') as HTMLInputElement).value) || 0) : 0,
            fittingRate: showFitting ? (Number((form.elements.namedItem('fitting-rate') as HTMLInputElement).value) || 0) : 0,
            expense: Number((form.elements.namedItem('expense') as HTMLInputElement).value) || 0,
            employeeName: employees.find(emp => emp.id === employeeId)?.name || 'Unknown',
            workCategoryName: categories.find(cat => cat.id === workCategoryId)?.name || 'Unknown',
            status: 'pending' as const
        };

        if (!data.date || !data.employeeId || !data.workCategoryId) {
            setMessage('অনুগ্রহ করে তারিখ,কর্মচারী ও ক্যাটাগরি সিলেক্ট করুন।');
            setIsSubmitting(false);
            setTimeout(() => setMessage(''), 3000);
            return;
        }

        try {
            await addWorkRecord(data);
            setMessage('কাজ সফলভাবে যোগ হয়েছে!');
            setTimeout(() => {
                setMessage('');
                if(onWorkAdded) onWorkAdded();
            }, 1500);
        } catch (error) {
            setMessage('সমস্যা হয়েছে, আবার চেষ্টা করুন।');
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        message,
        isSubmitting,
        filteredEmployees,
        filteredCategories,
        showFitting,
        handleSubmit,
        selectedEmployeeId,
        setSelectedEmployeeId,
        handleCategoryChange
    };
};