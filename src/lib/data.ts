'use server';
import {
  Timestamp,
} from 'firebase-admin/firestore';
import type { Supplier, Order } from './types';
import { getAdminFirestore } from '@/firebase/admin';

export async function getSuppliers(): Promise<Supplier[]> {
  const firestore = getAdminFirestore();
  const suppliersCollection = firestore.collection('suppliers').orderBy('name');
  const snapshot = await suppliersCollection.get();

  const suppliersPromises = snapshot.docs.map(async (supplierDoc) => {
    const supplierData = supplierDoc.data() as Omit<Supplier, 'id' | 'orders'>;
    const ordersCollection = supplierDoc.ref.collection('orders').orderBy('date', 'desc');
    const ordersSnapshot = await ordersCollection.get();
    
    const orders = ordersSnapshot.docs.map(orderDoc => {
      const data = orderDoc.data();
      const dateValue = data.date;
      
      let dateString: string;
      if (dateValue instanceof Timestamp) {
        dateString = dateValue.toDate().toLocaleDateString('es-ES');
      } else if (dateValue instanceof Date) {
        dateString = dateValue.toLocaleDateString('es-ES');
      } else {
        dateString = String(dateValue);
      }

      return {
        id: orderDoc.id,
        ...data,
        date: dateString,
        items: data.items || [],
      };
    }) as Order[];

    return {
      id: supplierDoc.id,
      ...supplierData,
      orders,
    };
  });

  return Promise.all(suppliersPromises);
}

export async function addSupplier(
  data: Omit<Supplier, 'id' | 'orders'> & { orders: Omit<Order, 'id'>[] }
): Promise<Supplier> {
  const firestore = getAdminFirestore();
  const { orders, ...supplierData } = data;
  
  const batch = firestore.batch();
  
  const newSupplierRef = firestore.collection('suppliers').doc();

  batch.set(newSupplierRef, {
    ...supplierData,
    createdAt: Timestamp.now(),
  });

  const newOrder = orders[0];
  let createdOrder: Order | null = null;

  if (newOrder) {
    const orderRef = newSupplierRef.collection('orders').doc();
    const orderDate = new Date();
    batch.set(orderRef, {
      ...newOrder,
      date: Timestamp.fromDate(orderDate),
    });
    createdOrder = {
      ...newOrder,
      id: orderRef.id,
      date: orderDate.toLocaleDateString('es-ES'),
    };
  }
  
  await batch.commit();

  return {
    id: newSupplierRef.id,
    ...supplierData,
    orders: createdOrder ? [createdOrder] : [],
  };
}

export async function addOrderToSupplier(
  supplierId: string,
  orderData: Omit<Order, 'id'>
): Promise<Order> {
  const firestore = getAdminFirestore();
  const ordersCollection = firestore.collection(`suppliers/${supplierId}/orders`);
  const orderDate = new Date();
  const orderRef = await ordersCollection.add({
    ...orderData,
    date: Timestamp.fromDate(orderDate),
  });

  return {
    id: orderRef.id,
    ...orderData,
    date: orderDate.toLocaleDateString('es-ES'),
  };
}

export async function updateSupplierDetails(
  supplierId: string,
  data: Partial<Pick<Supplier, 'name' | 'contact' | 'phone'>>
): Promise<Supplier | null> {
  const firestore = getAdminFirestore();
  const supplierRef = firestore.doc(`suppliers/${supplierId}`);
  await supplierRef.update({
    ...data,
    updatedAt: Timestamp.now()
  });
  const updatedDoc = await supplierRef.get();
  if (updatedDoc.exists) {
    // Note: this won't return orders, as they are a subcollection
    return { id: updatedDoc.id, ...updatedDoc.data() } as Supplier;
  }
  return null;
}

export async function deleteSupplierById(supplierId: string): Promise<void> {
  const firestore = getAdminFirestore();
  const supplierRef = firestore.doc(`suppliers/${supplierId}`);
  
  const ordersCollection = supplierRef.collection('orders');
  const ordersSnapshot = await ordersCollection.get();
  
  const batch = firestore.batch();

  for (const orderDoc of ordersSnapshot.docs) {
    batch.delete(orderDoc.ref);
  }

  batch.delete(supplierRef);
  
  await batch.commit();
}
