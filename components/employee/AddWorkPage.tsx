import React from 'react';
import { useAddWorkForm } from '../../hooks/useAddWorkForm';
import { toBengaliNumber } from '../../utils/formatters';
import { CalculationCard } from './add-work/CalculationCard';
import { ExpenseInput } from './add-work/ExpenseInput';

interface AddWorkPageProps {
    onWorkAdded: () => void;
    filterDesignation?: string;
    preSelectedEmployeeId?: string;
}

const AddWorkPage: React.FC<AddWorkPageProps> = ({ onWorkAdded, filterDesignation, preSelectedEmployeeId }) => {
    const {
        message,
        isSubmitting,
        filteredEmployees,
        filteredCategories,
        showFitting,
        handleSubmit,
        selectedEmployeeId,
        setSelectedEmployeeId,
        handleCategoryChange
    } = useAddWorkForm(filterDesignation, onWorkAdded, preSelectedEmployeeId);

    // Common input class for consistency
    const selectClass = "w-full p-4 bg-[#2b3245] border border-gray-700 rounded-xl text-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none appearance-none transition-colors";

    return (
        <div className="max-w-2xl mx-auto pb-10">
            <div className="bg-[#1e2330] p-6 md:p-8 rounded-3xl shadow-2xl border border-gray-800">
                <h2 className="text-2xl font-bold text-center text-white mb-8 border-b border-gray-700 pb-4">
                    {filterDesignation ? `${filterDesignation} কাজ যোগ` : 'নতুন কাজ যোগ করুন'}
                </h2>
                
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Date Input */}
                    <div className="relative">
                        <input 
                            type="date" 
                            name="date" 
                            defaultValue={new Date().toISOString().split('T')[0]} 
                            className={`${selectClass} text-white`}
                            required 
                        />
                    </div>
                    
                    {/* Employee Select */}
                    <div className="relative">
                        <select 
                            name="employeeId" 
                            value={selectedEmployeeId}
                            onChange={(e) => setSelectedEmployeeId(e.target.value)}
                            className={selectClass}
                            required
                        >
                            <option value="" disabled>{filterDesignation || 'কর্মচারী'} সিলেক্ট করুন</option>
                            {filteredEmployees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                    </div>

                    {/* Category Select */}
                    <div className="relative">
                        <select 
                            name="categoryId" 
                            className={selectClass}
                            required
                            onChange={handleCategoryChange}
                        >
                            <option value="" disabled selected>কাজের নাম সিলেক্ট করুন</option>
                            {filteredCategories.map(c => (
                                <option key={c.id} value={c.id}>
                                    {c.name} {c.rate !== undefined ? `(রেট: ${toBengaliNumber(c.rate)})` : ''} {showFitting && c.fittingRate !== undefined ? `(ফিটিং: ${toBengaliNumber(c.fittingRate)})` : ''}
                                </option>
                            ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                    </div>

                    {/* Work Calculation Section */}
                    <CalculationCard 
                        title="কাজের হিসাব" 
                        quantityName="quantity" 
                        rateName="rate" 
                        qtyLabel="কাজ সংখ্যা (জোড়া)"
                        rateLabel="কাজের রেট"
                    />

                    {/* Fitting Calculation Section (Conditional) */}
                    {showFitting && (
                        <CalculationCard 
                            title="ফিটিং হিসাব" 
                            quantityName="fitting-quantity" 
                            rateName="fitting-rate" 
                            qtyLabel="ফিটিং সংখ্যা (জোড়া)"
                            rateLabel="ফিটিং রেট"
                        />
                    )}

                    {/* Expense Input */}
                    <ExpenseInput />

                    {/* Submit Button */}
                    <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-xl shadow-lg shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
                    >
                        {isSubmitting ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                সেভ হচ্ছে...
                            </>
                        ) : 'যোগ করুন'}
                    </button>
                </form>

                {message && (
                    <div className={`mt-6 p-4 rounded-xl text-center font-medium ${message.includes('সফল') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                        {message}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AddWorkPage;