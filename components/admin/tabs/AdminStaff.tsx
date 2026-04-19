import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../../firebase';
import { SystemAdmin } from '../../../types';
import * as Icons from 'lucide-react';

export const AdminStaff: React.FC = () => {
    const [admins, setAdmins] = useState<SystemAdmin[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formData, setFormData] = useState<Partial<SystemAdmin>>({
        email: '',
        role: 'support_staff',
        permissions: []
    });

    const PERMISSIONS = [
        { id: 'users', label: 'User Management' },
        { id: 'subscriptions', label: 'Subscriptions' },
        { id: 'modules', label: 'Dynamic Modules' },
        { id: 'settings', label: 'Settings' }
    ];

    useEffect(() => {
        const q = query(collection(db, 'systemAdmins'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data: SystemAdmin[] = [];
            snapshot.forEach(doc => {
                data.push({ email: doc.id, ...doc.data() } as SystemAdmin);
            });
            setAdmins(data);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.email) return;

        const emailLower = formData.email.toLowerCase();
        try {
            await setDoc(doc(db, 'systemAdmins', emailLower), {
                role: formData.role,
                permissions: formData.permissions || [],
                createdAt: new Date().toISOString()
            });
            setIsFormOpen(false);
            setFormData({ email: '', role: 'support_staff', permissions: [] });
            alert('Staff member added successfully!');
        } catch (error: any) {
            alert('Error adding staff: ' + error.message);
        }
    };

    const handleDelete = async (email: string) => {
        if (!window.confirm(`Are you sure you want to remove ${email}?`)) return;
        try {
            await deleteDoc(doc(db, 'systemAdmins', email));
        } catch (error: any) {
            alert('Error removing staff: ' + error.message);
        }
    };

    const togglePermission = (permId: string) => {
        const current = formData.permissions || [];
        if (current.includes(permId)) {
            setFormData({ ...formData, permissions: current.filter(p => p !== permId) });
        } else {
            setFormData({ ...formData, permissions: [...current, permId] });
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-400">Loading staff...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">System Staff</h2>
                <button 
                    onClick={() => setIsFormOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center gap-2"
                >
                    <Icons.UserPlus size={18} /> Add Staff
                </button>
            </div>

            {isFormOpen && (
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Add New Staff</h3>
                    <form onSubmit={handleSave} className="space-y-4">
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">Email Address</label>
                            <input 
                                type="email" 
                                value={formData.email}
                                onChange={e => setFormData({...formData, email: e.target.value})}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">Role</label>
                            <select 
                                value={formData.role}
                                onChange={e => setFormData({...formData, role: e.target.value as any})}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white"
                            >
                                <option value="support_staff">Support Staff</option>
                                <option value="super_admin">Super Admin</option>
                            </select>
                        </div>
                        
                        {formData.role === 'support_staff' && (
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Permissions</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {PERMISSIONS.map(perm => (
                                        <label key={perm.id} className="flex items-center gap-2 text-slate-300">
                                            <input 
                                                type="checkbox"
                                                checked={(formData.permissions || []).includes(perm.id)}
                                                onChange={() => togglePermission(perm.id)}
                                                className="rounded border-slate-600 bg-slate-900 text-blue-500"
                                            />
                                            {perm.label}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex gap-3 pt-4">
                            <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-xl">Save</button>
                            <button type="button" onClick={() => setIsFormOpen(false)} className="bg-slate-700 text-white px-6 py-2 rounded-xl">Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700">
                <table className="w-full text-left">
                    <thead className="bg-slate-900/50 text-slate-400 text-sm">
                        <tr>
                            <th className="p-4">Email</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Permissions</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50">
                        {admins.map(admin => (
                            <tr key={admin.email} className="text-slate-300">
                                <td className="p-4">{admin.email}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs ${admin.role === 'super_admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                        {admin.role.replace('_', ' ').toUpperCase()}
                                    </span>
                                </td>
                                <td className="p-4 text-sm text-slate-400">
                                    {admin.role === 'super_admin' ? 'All Access' : admin.permissions?.join(', ') || 'None'}
                                </td>
                                <td className="p-4 text-right">
                                    <button onClick={() => handleDelete(admin.email)} className="text-red-400 hover:text-red-300 p-2">
                                        <Icons.Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {admins.length === 0 && (
                            <tr>
                                <td colSpan={4} className="p-8 text-center text-slate-500">No staff members found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
