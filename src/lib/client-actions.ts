
'use client';

import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  writeBatch,
  getDocs,
  Timestamp,
  Firestore,
} from 'firebase/firestore';
import type { Order, Supplier } from './types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// IMPORTANT: These functions must be called from within components that have access to the Firebase context.

export function createSupplier(
  db: Firestore, // Firestore instance
  userId: string,
  data: Omit<Supplier, 'id' | 'orders' | 'userId'>
): Promise<{ success: boolean; message: string; supplierId?: string }> {
  const supplierData = {
    ...data,
    userId: userId,
    createdAt: Timestamp.now(),
  };

  const suppliersCollection = collection(db, 'suppliers');
  
  // Use .then() and .catch() for non-blocking UI updates and proper error handling.
  return addDoc(suppliersCollection, supplierData)
    .then(docRef => {
      // On success, return the success state for the UI to handle.
      return {
        success: true,
        message: `Proveedor "${data.name}" registrado con éxito.`,
        supplierId: docRef.id,
      };
    })
    .catch(error => {
      // On failure, create and emit the detailed, contextual error.
      const permissionError = new FirestorePermissionError({
        path: suppliersCollection.path,
        operation: 'create',
        requestResourceData: supplierData,
      });
      errorEmitter.emit('permission-error', permissionError);

      // Return a failure state for the UI. The detailed error will appear in the dev overlay.
      return {
        success: false,
        message: 'Error al registrar el proveedor. Revisa la consola de desarrollo para más detalles.',
      };
    });
}


export async function createOrder(
  db: any, // Firestore instance
  supplierId: string,
  orderData: Omit<Order, 'id'>
) {
  try {
    const ordersCollection = collection(db, `suppliers/${supplierId}/orders`);
    
    // Add unique IDs to each order item before saving
    const itemsWithIds = orderData.items.map(item => ({
        ...item,
        id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    }));

    await addDoc(ordersCollection, {
      ...orderData,
      items: itemsWithIds,
      date: Timestamp.now(),
    });
    return {
      success: true,
      message: 'Nuevo pedido guardado con éxito.',
    };
  } catch (error) {
    console.error('Error in createOrder action:', error);
    const permissionError = new FirestorePermissionError({
        path: `suppliers/${supplierId}/orders`,
        operation: 'create',
        requestResourceData: orderData,
      });
    errorEmitter.emit('permission-error', permissionError);
    return {
      success: false,
      message: 'Error al guardar el nuevo pedido.',
    };
  }
}

export async function updateSupplier(
  db: any, // Firestore instance
  supplierId: string,
  data: Partial<Pick<Supplier, 'name' | 'contact' | 'phone'>>
) {
  const supplierRef = doc(db, 'suppliers', supplierId);
  try {
    await updateDoc(supplierRef, {
      ...data,
      updatedAt: Timestamp.now(),
    });
    return {
      success: true,
      message: `Detalles del proveedor actualizados.`,
    };
  } catch (error) {
    console.error('Error in updateSupplier action:', error);
     const permissionError = new FirestorePermissionError({
        path: supplierRef.path,
        operation: 'update',
        requestResourceData: data,
      });
    errorEmitter.emit('permission-error', permissionError);
    return {
      success: false,
      message: 'Error al actualizar el proveedor.',
    };
  }
}

export async function deleteSupplier(
  db: any, // Firestore instance
  supplierId: string
) {
  const supplierRef = doc(db, 'suppliers', supplierId);
  try {
    const ordersCollection = collection(supplierRef, 'orders');
    const ordersSnapshot = await getDocs(ordersCollection);

    const batch = writeBatch(db);

    ordersSnapshot.docs.forEach(orderDoc => {
      batch.delete(orderDoc.ref);
    });

    batch.delete(supplierRef);

    await batch.commit();

    return {
      success: true,
      message: 'Proveedor eliminado.',
    };
  } catch (error) {
    console.error('Error in deleteSupplier action:', error);
    const permissionError = new FirestorePermissionError({
        path: supplierRef.path,
        operation: 'delete',
      });
    errorEmitter.emit('permission-error', permissionError);
    return {
      success: false,
      message: 'Error al eliminar el proveedor.',
    };
  }
}
