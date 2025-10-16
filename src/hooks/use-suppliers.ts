'use client';
import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  query,
  onSnapshot,
  Timestamp,
  where,
  orderBy,
  FirestoreError,
} from 'firebase/firestore';
import { useFirestore, useUser } from '@/firebase';
import type { Supplier, Order } from '@/lib/types';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';

export function useSuppliers() {
  const db = useFirestore();
  const { user } = useUser();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refetchSuppliers = useCallback(() => {
    // CRITICAL: Do not proceed if the user is not yet available.
    // This prevents queries from running without the required 'userId' filter.
    if (!user) {
      // If there's no user, there are no suppliers to fetch.
      // Set loading to false and clear any existing data.
      setSuppliers([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    
    // This query now correctly and safely filters by userId.
    const q = query(
      collection(db, 'suppliers'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      querySnapshot => {
        const suppliersData: Omit<Supplier, 'orders'>[] = [];
        querySnapshot.forEach(doc => {
          suppliersData.push({
            id: doc.id,
            ...doc.data(),
          } as Omit<Supplier, 'orders'>);
        });

        // Client-side sorting is more flexible and avoids complex index requirements.
        const sortedSuppliers = suppliersData.sort((a, b) => a.name.localeCompare(b.name));

        if (sortedSuppliers.length === 0) {
          setSuppliers([]);
          setIsLoading(false);
          return;
        }

        const suppliersWithOrders: Supplier[] = sortedSuppliers.map(s => ({...s, orders: []}));
        
        const orderListeners: (()=>void)[] = [];

        suppliersWithOrders.forEach((supplier, supplierIndex) => {
          const ordersQuery = query(
            collection(db, `suppliers/${supplier.id}/orders`),
            orderBy('date', 'desc')
          );

          const orderUnsubscribe = onSnapshot(ordersQuery, ordersSnapshot => {
            const orders: Order[] = [];
            ordersSnapshot.forEach(orderDoc => {
              const data = orderDoc.data();
              const dateValue = data.date;
              let dateString: string;
              
              if (dateValue instanceof Timestamp) {
                dateString = dateValue.toDate().toLocaleDateString('es-ES');
              } else if (typeof dateValue === 'string') {
                dateString = new Date(dateValue).toLocaleDateString('es-ES');
              } else {
                 dateString = new Date().toLocaleDateString('es-ES');
              }
              
              orders.push({
                id: orderDoc.id,
                ...data,
                date: dateString,
              } as Order);
            });
            
            setSuppliers(currentSuppliers => 
              currentSuppliers.map(s => s.id === supplier.id ? {...s, orders: orders} : s)
            );
            
          },
          (error) => {
             const contextualError = new FirestorePermissionError({
                operation: 'list',
                path: `suppliers/${supplier.id}/orders`,
             });
             errorEmitter.emit('permission-error', contextualError);
             setIsLoading(false);
          });
          orderListeners.push(orderUnsubscribe);
        });
        
        setSuppliers(suppliersWithOrders);
        setIsLoading(false);
        
        return () => {
          orderListeners.forEach(unsub => unsub());
        };
      },
      error => {
        const contextualError = new FirestorePermissionError({
            path: 'suppliers',
            operation: 'list',
        });
        errorEmitter.emit('permission-error', contextualError);
        setSuppliers([]);
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [db, user]);

  useEffect(() => {
    // This effect runs when the component mounts and whenever refetchSuppliers changes (which it won't, thanks to useCallback).
    // The key is that refetchSuppliers itself depends on `user`, so when `user` changes,
    // this effect will re-run and call the new version of refetchSuppliers.
    const unsubscribe = refetchSuppliers();
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [refetchSuppliers]);

  return { suppliers, isLoading, refetchSuppliers };
}
