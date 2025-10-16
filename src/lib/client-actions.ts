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
} from 'firebase/firestore';
import type { Order, Supplier } from './types';

// IMPORTANT: These functions must be called from within components that have access to the Firebase context.

export async function createSupplier(
  db: any, // Firestore instance
  userId: string,
  data: Omit<Supplier, 'id' | 'orders' | 'userId'> & { orders: Omit<Order, 'id'>[] }
) {
  try {
    const { orders, ...supplierData } = data;
    const batch = writeBatch(db);

    const newSupplierRef = doc(collection(db, 'suppliers'));
    batch.set(newSupplierRef, {
      ...supplierData,
      userId: userId, // Ensure userId is set on the supplier
      createdAt: Timestamp.now(),
    });

    const newOrder = orders[0];
    if (newOrder) {
      const orderRef = doc(
        collection(db, `suppliers/${newSupplierRef.id}/orders`)
      );
      batch.set(orderRef, {
        ...newOrder,
        date: Timestamp.now(),
        userId: userId, // Explicitly add userId to the order as well
      });
    }

    await batch.commit();
    return {
      success: true,
      message: `Proveedor "${data.name}" registrado con éxito.`,
      supplierId: newSupplierRef.id,
    };
  } catch (error) {
    console.error('Error in createSupplier action:', error);
    return {
      success: false,
      message: 'Error al registrar el proveedor.',
    };
  }
}

export async function createOrder(
  db: any, // Firestore instance
  supplierId: string,
  orderData: Omit<Order, 'id'>
) {
  try {
    const ordersCollection = collection(db, `suppliers/${supplierId}/orders`);
    await addDoc(ordersCollection, {
      ...orderData,
      date: Timestamp.now(),
    });
    return {
      success: true,
      message: 'Nuevo pedido guardado con éxito.',
    };
  } catch (error) {
    console.error('Error in createOrder action:', error);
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
  try {
    const supplierRef = doc(db, 'suppliers', supplierId);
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
  try {
    const supplierRef = doc(db, 'suppliers', supplierId);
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
    return {
      success: false,
      message: 'Error al eliminar el proveedor.',
    };
  }
}
