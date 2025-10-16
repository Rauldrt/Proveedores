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
      return () => {};
    }

    setIsLoading(true);
    //
    // The query now only filters by userId. The ordering will be handled on the client side.
    // This avoids the need for a composite index in Firestore, which was causing a misleading
    // "Missing or insufficient permissions" error.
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

        // Client-side sorting
        suppliersData.sort((a, b) => a.name.localeCompare(b.name));

        const suppliersWithOrders: Supplier[] = [];
        let pendingOrders = suppliersData.length;

        if (suppliersData.length === 0) {
          setSuppliers([]);
          setIsLoading(false);
          return;
        }

        const orderListeners: (()=>void)[] = [];

        suppliersData.forEach(supplier => {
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
            
            // Sort the final list again after orders are attached
            setSuppliers(
              [...suppliersWithOrders].sort((a, b) => a.name.localeCompare(b.name))
            );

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
             setIsLoading(false);
          });
          orderListeners.push(orderUnsubscribe);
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

    return () => {
      unsubscribe();
    };
  }, [db, user]);

  useEffect(() => {
    const unsubscribe = refetchSuppliers();
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [refetchSuppliers]);

  return { suppliers, isLoading, refetchSuppliers };
}
