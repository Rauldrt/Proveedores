'use client';
import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
  where,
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
    if (!user) {
      setIsLoading(false);
      setSuppliers([]);
      return;
    }

    setIsLoading(true);
    // Correctly query for suppliers belonging to the current user
    const q = query(
      collection(db, 'suppliers'),
      where('userId', '==', user.uid),
      orderBy('name')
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

        const suppliersWithOrders: Supplier[] = [];
        let pendingOrders = suppliersData.length;

        if (suppliersData.length === 0) {
          setSuppliers([]);
          setIsLoading(false);
          return;
        }

        suppliersData.forEach(supplier => {
          const ordersQuery = query(
            collection(db, `suppliers/${supplier.id}/orders`),
            orderBy('date', 'desc')
          );
          onSnapshot(ordersQuery, ordersSnapshot => {
            const orders: Order[] = [];
            ordersSnapshot.forEach(orderDoc => {
              const data = orderDoc.data();
              const dateValue = data.date;
              let dateString: string;
              if (dateValue instanceof Timestamp) {
                dateString = dateValue.toDate().toLocaleDateString('es-ES');
              } else {
                dateString = new Date(dateValue).toLocaleDateString('es-ES');
              }
              orders.push({
                id: orderDoc.id,
                ...data,
                date: dateString,
              } as Order);
            });

            const existingSupplierIndex = suppliersWithOrders.findIndex(
              s => s.id === supplier.id
            );
            if (existingSupplierIndex > -1) {
              suppliersWithOrders[existingSupplierIndex].orders = orders;
            } else {
              suppliersWithOrders.push({ ...supplier, orders });
            }

            setSuppliers(
              [...suppliersWithOrders].sort((a, b) => a.name.localeCompare(b.name))
            );

            // This logic is flawed for real-time updates but works for initial load.
            // A more robust solution might use Promise.all for the initial fetch.
            if (pendingOrders > 0) {
              pendingOrders--;
              if (pendingOrders === 0) {
                setIsLoading(false);
              }
            }
          },
          (error) => {
             const contextualError = new FirestorePermissionError({
                operation: 'list',
                path: `suppliers/${supplier.id}/orders`,
             });
             errorEmitter.emit('permission-error', contextualError);
             // Also stop loading on sub-collection error
             setIsLoading(false);
          });
        });
      },
      error => {
        const contextualError = new FirestorePermissionError({
            path: 'suppliers',
            operation: 'list',
        });
        errorEmitter.emit('permission-error', contextualError);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [db, user]);

  useEffect(() => {
    // This will run when the component mounts and when `refetchSuppliers` (and its dependency `user`) changes.
    const unsubscribe = refetchSuppliers();
    return () => {
      // Cleanup the subscription when the component unmounts or dependencies change.
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [refetchSuppliers]);

  return { suppliers, isLoading, refetchSuppliers };
}
