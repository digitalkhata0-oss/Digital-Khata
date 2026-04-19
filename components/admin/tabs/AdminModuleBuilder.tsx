import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../firebase';
import { DynamicModule, DynamicColumn } from '../../../types';
import { handleFirestoreError, OperationType } from '../../../utils/firestoreErrorHandler';

const AdminModuleBuilder: React.FC = () => {
    const [modules, setModules] = useState<DynamicModule[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [currentModule, setCurrentModule] = useState<Partial<DynamicModule>>({
        name: '',
        icon: 'Box',
        isActive: true,
        allowEmployees: true,
        columns: []
    });

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, 'dynamicModules'), (snapshot) => {
            const mods: DynamicModule[] = [];
            snapshot.forEach(doc => {
                mods.push({ id: doc.id, ...doc.data() } as DynamicModule);
            });
            setModules(mods);
            setLoading(false);
        }, (error) => {
            handleFirestoreError(error, OperationType.LIST, 'dynamicModules');
        });
        return () => unsubscribe();
    }, []);

    const handleSaveModule = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentModule.name) return;

        const moduleId = currentModule.id || Date.now().toString();
        const moduleData: DynamicModule = {
            id: moduleId,
            name: currentModule.name || '',
            icon: currentModule.icon || 'Box',
            isActive: currentModule.isActive ?? true,
            allowEmployees: currentModule.allowEmployees ?? true,
            columns: currentModule.columns || [],
            createdAt: currentModule.createdAt || new Date().toISOString()
        };

        try {
            await setDoc(doc(db, 'dynamicModules', moduleId), moduleData);
            setIsEditing(false);
            setCurrentModule({ name: '', icon: 'Box', isActive: true, allowEmployees: true, columns: [] });
        } catch (error) {
            console.error("Error saving module:", error);
            alert("Error saving module");
        }
    };

    const handleDeleteModule = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this module?')) {
            await deleteDoc(doc(db, 'dynamicModules', id));
        }
    };

    const addColumn = () => {
        setCurrentModule(prev => ({
            ...prev,
            columns: [...(prev.columns || []), { id: Date.now().toString(), label: '', type: 'text', required: false }]
        }));
    };

    const updateColumn = (index: number, field: keyof DynamicColumn, value: any) => {
        setCurrentModule(prev => {
            const newCols = [...(prev.columns || [])];
            newCols[index] = { ...newCols[index], [field]: value };
            return { ...prev, columns: newCols };
        });
    };

    const removeColumn = (index: number) => {
        setCurrentModule(prev => {
            const newCols = [...(prev.columns || [])];
            newCols.splice(index, 1);
            return { ...prev, columns: newCols };
        });
    };

    if (loading) return <div className="p-8 text-cyan-500 animate-pulse">Loading Module Builder...</div>;

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Dynamic Module Builder</h2>
                {!isEditing && (
                    <button 
                        onClick={() => setIsEditing(true)}
                        className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-cyan-500/20"
                    >
                        + Create New Service
                    </button>
                )}
            </div>

            {isEditing ? (
                <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-white">{currentModule.id ? 'Edit Service' : 'New Service'}</h3>
                        <button onClick={() => { setIsEditing(false); setCurrentModule({ name: '', icon: 'Box', isActive: true, allowEmployees: true, columns: [] }); }} className="text-slate-500 hover:text-white">Cancel</button>
                    </div>
                    
                    <form onSubmit={handleSaveModule} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Service Name</label>
                                <input 
                                    type="text" 
                                    value={currentModule.name} 
                                    onChange={e => setCurrentModule({...currentModule, name: e.target.value})}
                                    className="w-full bg-slate-800 border border-slate-700 p-4 rounded-2xl text-white outline-none focus:border-cyan-500"
                                    placeholder="e.g. বাকি খাতা"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Icon (Lucide Name)</label>
                                <input 
                                    type="text" 
                                    value={currentModule.icon} 
                                    onChange={e => setCurrentModule({...currentModule, icon: e.target.value})}
                                    className="w-full bg-slate-800 border border-slate-700 p-4 rounded-2xl text-white outline-none focus:border-cyan-500"
                                    placeholder="e.g. BookOpen"
                                />
                            </div>
                        </div>

                        <div className="flex gap-6">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    checked={currentModule.isActive} 
                                    onChange={e => setCurrentModule({...currentModule, isActive: e.target.checked})}
                                    className="w-5 h-5 rounded border-slate-700 text-cyan-500 focus:ring-cyan-500 bg-slate-800"
                                />
                                <span className="text-sm font-bold text-slate-300">Active (Visible to Users)</span>
                            </label>
                            
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    checked={currentModule.allowEmployees} 
                                    onChange={e => setCurrentModule({...currentModule, allowEmployees: e.target.checked})}
                                    className="w-5 h-5 rounded border-slate-700 text-cyan-500 focus:ring-cyan-500 bg-slate-800"
                                />
                                <span className="text-sm font-bold text-slate-300">Allow Employees Access</span>
                            </label>
                        </div>

                        <div className="border-t border-slate-800 pt-6">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-lg font-bold text-white">Data Columns</h4>
                                <button type="button" onClick={addColumn} className="text-sm bg-slate-800 hover:bg-slate-700 text-cyan-400 px-4 py-2 rounded-xl transition-colors">
                                    + Add Column
                                </button>
                            </div>
                            
                            <div className="space-y-3">
                                {currentModule.columns?.map((col, index) => (
                                    <div key={col.id} className="flex gap-3 items-center bg-slate-800/50 p-3 rounded-2xl border border-slate-700/50">
                                        <input 
                                            type="text" 
                                            value={col.label} 
                                            onChange={e => updateColumn(index, 'label', e.target.value)}
                                            placeholder="Column Name (e.g. Amount)"
                                            className="flex-1 bg-slate-900 border border-slate-700 p-3 rounded-xl text-white text-sm outline-none focus:border-cyan-500"
                                            required
                                        />
                                        <select 
                                            value={col.type}
                                            onChange={e => updateColumn(index, 'type', e.target.value)}
                                            className="bg-slate-900 border border-slate-700 p-3 rounded-xl text-white text-sm outline-none focus:border-cyan-500"
                                        >
                                            <option value="text">Text</option>
                                            <option value="number">Number</option>
                                            <option value="date">Date</option>
                                            <option value="boolean">Yes/No</option>
                                        </select>
                                        <select 
                                            value={col.width || 'medium'}
                                            onChange={e => updateColumn(index, 'width', e.target.value)}
                                            className="bg-slate-900 border border-slate-700 p-3 rounded-xl text-white text-sm outline-none focus:border-cyan-500"
                                        >
                                            <option value="small">Small (1/4)</option>
                                            <option value="medium">Medium (1/2)</option>
                                            <option value="large">Large (3/4)</option>
                                            <option value="full">Full Width</option>
                                        </select>
                                        <label className="flex items-center gap-2 text-sm text-slate-400">
                                            <input 
                                                type="checkbox" 
                                                checked={col.required}
                                                onChange={e => updateColumn(index, 'required', e.target.checked)}
                                                className="rounded border-slate-700"
                                            />
                                            Required
                                        </label>
                                        <button type="button" onClick={() => removeColumn(index)} className="p-3 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors">
                                            ✕
                                        </button>
                                    </div>
                                ))}
                                {currentModule.columns?.length === 0 && (
                                    <p className="text-slate-500 text-sm text-center py-4">No columns added yet. Add columns to define what data users can enter.</p>
                                )}
                            </div>
                        </div>

                        <button type="submit" className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-cyan-500/20">
                            Save Service Module
                        </button>
                    </form>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {modules.map(module => (
                        <div key={module.id} className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem] relative group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="w-12 h-12 bg-cyan-500/10 text-cyan-500 rounded-2xl flex items-center justify-center text-xl border border-cyan-500/20">
                                    {module.icon || '📦'}
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => { setCurrentModule(module); setIsEditing(true); }} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors">Edit</button>
                                    <button onClick={() => handleDeleteModule(module.id)} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors">Delete</button>
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-1">{module.name}</h3>
                            <div className="flex gap-2 mb-4">
                                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${module.isActive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'}`}>
                                    {module.isActive ? 'Active' : 'Inactive'}
                                </span>
                                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${module.allowEmployees ? 'bg-blue-500/10 text-blue-500' : 'bg-slate-800 text-slate-500'}`}>
                                    {module.allowEmployees ? 'Employees Allowed' : 'Admin Only'}
                                </span>
                            </div>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2">Columns ({module.columns?.length || 0})</p>
                            <div className="flex flex-wrap gap-2">
                                {module.columns?.map(col => (
                                    <span key={col.id} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700">
                                        {col.label} ({col.type})
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminModuleBuilder;
