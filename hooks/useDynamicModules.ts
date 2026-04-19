import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { DynamicModule } from '../types';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export const useDynamicModules = () => {
    const [modules, setModules] = useState<DynamicModule[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(collection(db, 'dynamicModules'), where('isActive', '==', true));
        const unsubscribe = onSnapshot(q, (snapshot) => {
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

    return { modules, loading };
};
