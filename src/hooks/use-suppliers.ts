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
      setSuppliers([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    
    // The query MUST filter by userId to comply with security rules.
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

        if (suppliersData.length === 0) {
          setSuppliers([]);
          setIsLoading(false);
          return;
        }

        const suppliersWithOrders: Supplier[] = [...suppliersData].map(s => ({...s, orders: []}));
        setSuppliers(suppliersWithOrders); // Set initial suppliers to avoid empty screen
        
        const orderListeners: (()=>void)[] = [];

        suppliersData.forEach((supplier, supplierIndex) => {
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

            // Update the state in an immutable way
            setSuppliers(currentSuppliers => {
                const newSuppliers = [...currentSuppliers];
                const targetSupplierIndex = newSuppliers.findIndex(s => s.id === supplier.id);
                if (targetSupplierIndex !== -1) {
                    newSuppliers[targetSupplierIndex] = {
                        ...newSuppliers[targetSupplierIndex],
                        orders: orders,
                    };
                }
                // Sort again after updating orders
                return newSuppliers.sort((a, b) => a.name.localeCompare(b.name));
            });
            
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

        setIsLoading(false); // Set loading to false after initial supplier load
        
        // This is a cleanup function for all order listeners.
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
    const unsubscribe = refetchSuppliers();
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [refetchSuppliers]);

  return { suppliers, isLoading, refetchSuppliers };
}
