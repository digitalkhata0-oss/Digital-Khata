import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { DynamicModule, DynamicData } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import * as Icons from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { handleFirestoreError, OperationType } from '../../utils/firestoreErrorHandler';

interface DynamicModulePageProps {
    module: DynamicModule;
}

const getColumnWidthClass = (width?: string) => {
    switch(width) {
        case 'small': return 'w-[15%] min-w-[100px]';
        case 'medium': return 'w-[30%] min-w-[200px]';
        case 'large': return 'w-[50%] min-w-[300px]';
        case 'full': return 'w-full min-w-[400px]';
        default: return 'w-auto min-w-[150px]';
    }
};

const DynamicModulePage: React.FC<DynamicModulePageProps> = ({ module }) => {
    const { currentUser } = useAuth();
    const { userData } = useData();
    const [dataList, setDataList] = useState<DynamicData[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formData, setFormData] = useState<Record<string, any>>({});
    const [editingId, setEditingId] = useState<string | null>(null);

    const employeePortalId = localStorage.getItem('employeePortalId');
    const isEmployee = !!employeePortalId;
    const factoryId = isEmployee ? (userData?.uid || '') : (currentUser?.uid || '');
    const creatorId = isEmployee ? employeePortalId : 'admin';

    useEffect(() => {
        if (!factoryId) return;

        const q = query(
            collection(db, 'dynamicData'),
            where('moduleId', '==', module.id),
            where('uid', '==', factoryId)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const items: DynamicData[] = [];
            snapshot.forEach(doc => {
                items.push({ id: doc.id, ...doc.data() } as DynamicData);
            });
            // Sort by createdAt descending locally since we might not have a composite index
            items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setDataList(items);
            setLoading(false);
        }, (error) => {
            handleFirestoreError(error, OperationType.LIST, 'dynamicData');
        });

        return () => unsubscribe();
    }, [module.id, factoryId]);

    const handleInputChange = (colId: string, value: any) => {
        setFormData(prev => ({ ...prev, [colId]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!factoryId) return;

        const dataId = editingId || Date.now().toString();
        const payload: DynamicData = {
            id: dataId,
            uid: factoryId,
            moduleId: module.id,
            data: formData,
            createdAt: editingId ? (dataList.find(d => d.id === editingId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
            createdBy: creatorId
        };

        try {
            await setDoc(doc(db, 'dynamicData', dataId), payload);
            setIsFormOpen(false);
            setFormData({});
            setEditingId(null);
        } catch (error) {
            console.error("Error saving data:", error);
            alert("Error saving data");
        }
    };

    const handleEdit = (item: DynamicData) => {
        setFormData(item.data);
        setEditingId(item.id);
        setIsFormOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this record?')) {
            await deleteDoc(doc(db, 'dynamicData', id));
        }
    };

    const downloadPDF = () => {
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.text(module.name, 14, 22);
        
        const tableColumn = module.columns.map(col => col.label);
        const tableRows = dataList.map(item => {
            return module.columns.map(col => {
                if (col.type === 'boolean') return item.data[col.id] ? 'Yes' : 'No';
                if (col.type === 'date' && item.data[col.id]) return new Date(item.data[col.id]).toLocaleDateString();
                return item.data[col.id] || '';
            });
        });
        
        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 30,
            theme: 'grid',
            styles: { fontSize: 10 },
            headStyles: { fillColor: [59, 130, 246] } // Tailwind blue-500
        });
        
        doc.save(`${module.name.replace(/\s+/g, '_')}_Report.pdf`);
    };

    const IconComponent = (Icons as any)[module.icon] || Icons.Box;

    if (loading) return <div className="p-8 text-blue-500 animate-pulse text-center">Loading {module.name}...</div>;

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-24">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center">
                        <IconComponent size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white font-display">{module.name}</h2>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{dataList.length} Records</p>
                    </div>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <button 
                        onClick={downloadPDF}
                        disabled={dataList.length === 0}
                        className="flex-1 md:flex-none bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-6 py-3 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        <Icons.Download size={18} />
                        PDF
                    </button>
                    <button 
                        onClick={() => { setFormData({}); setEditingId(null); setIsFormOpen(true); }}
                        className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
                    >
                        <Icons.Plus size={18} />
                        Add New
                    </button>
                </div>
            </div>

            {isFormOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-[2rem] w-full max-w-md shadow-2xl relative max-h-[90vh] overflow-y-auto">
                        <button onClick={() => setIsFormOpen(false)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                            <Icons.X size={24} />
                        </button>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
                            {editingId ? 'Edit Record' : 'Add New Record'}
                        </h3>
                        
                        <form onSubmit={handleSubmit} className="flex flex-wrap -mx-2">
                            {module.columns.map(col => {
                                let widthClass = 'w-full';
                                if (col.width === 'small') widthClass = 'w-full sm:w-1/4';
                                else if (col.width === 'medium') widthClass = 'w-full sm:w-1/2';
                                else if (col.width === 'large') widthClass = 'w-full sm:w-3/4';

                                return (
                                <div key={col.id} className={`${widthClass} px-2 mb-4`}>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{col.label}</label>
                                    {col.type === 'boolean' ? (
                                        <label className="flex items-center gap-3 cursor-pointer p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                                            <input 
                                                type="checkbox" 
                                                checked={formData[col.id] || false}
                                                onChange={e => handleInputChange(col.id, e.target.checked)}
                                                className="w-5 h-5 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
                                            />
                                            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Yes / True</span>
                                        </label>
                                    ) : (
                                        <input 
                                            type={col.type === 'number' ? 'number' : col.type === 'date' ? 'date' : 'text'}
                                            value={formData[col.id] || ''}
                                            onChange={e => handleInputChange(col.id, col.type === 'number' ? Number(e.target.value) : e.target.value)}
                                            required={col.required}
                                            className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-3.5 rounded-xl text-slate-900 dark:text-white outline-none focus:border-blue-500 transition-colors"
                                            placeholder={`Enter ${col.label.toLowerCase()}`}
                                        />
                                    )}
                                </div>
                                );
                            })}
                            <div className="w-full px-2 mt-2">
                                <button type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20">
                                    Save Record
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] text-slate-500 font-black uppercase tracking-[0.15em] border-b border-slate-200 dark:border-slate-800">
                                {module.columns.map(col => (
                                    <th key={col.id} className={`p-4 ${getColumnWidthClass(col.width)}`}>{col.label}</th>
                                ))}
                                <th className="p-4 text-right w-24">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                            {dataList.map(item => (
                                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                    {module.columns.map(col => (
                                        <td key={col.id} className={`p-4 text-sm text-slate-700 dark:text-slate-300 ${getColumnWidthClass(col.width)}`}>
                                            {col.type === 'boolean' ? (
                                                <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${item.data[col.id] ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                                                    {item.data[col.id] ? 'Yes' : 'No'}
                                                </span>
                                            ) : col.type === 'date' ? (
                                                item.data[col.id] ? new Date(item.data[col.id]).toLocaleDateString() : ''
                                            ) : (
                                                item.data[col.id]
                                            )}
                                        </td>
                                    ))}
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => handleEdit(item)} className="p-2 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors">
                                                <Icons.Edit2 size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors">
                                                <Icons.Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {dataList.length === 0 && (
                                <tr>
                                    <td colSpan={module.columns.length + 1} className="p-8 text-center text-slate-500">
                                        No records found. Click "Add New" to create one.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DynamicModulePage;
