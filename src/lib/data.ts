'use server';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
  Timestamp,
  writeBatch,
} from 'firebase-admin/firestore';
import type { Supplier, Order } from './types';
import { getAdminFirestore } from '@/firebase/admin';

export async function getSuppliers(): Promise<Supplier[]> {
  const firestore = getAdminFirestore();
  const suppliersCollection = collection(firestore, 'suppliers');
  const snapshot = await getDocs(query(suppliersCollection, orderBy('name')));

  const suppliersPromises = snapshot.docs.map(async (supplierDoc) => {
    const supplierData = supplierDoc.data() as Omit<Supplier, 'id' | 'orders'>;
    const ordersCollection = collection(
      firestore,
      `suppliers/${supplierDoc.id}/orders`
    );
    const ordersSnapshot = await getDocs(
      query(ordersCollection, orderBy('date', 'desc'))
    );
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
  
  const batch = writeBatch(firestore);
  
  const newSupplierRef = doc(collection(firestore, 'suppliers'));

  batch.set(newSupplierRef, {
    ...supplierData,
    createdAt: serverTimestamp(),
  });

  const newOrder = orders[0];
  let createdOrder: Order | null = null;

  if (newOrder) {
    const ordersCollection = collection(firestore, `suppliers/${newSupplierRef.id}/orders`);
    const orderRef = doc(ordersCollection);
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
  const ordersCollection = collection(
    firestore,
    `suppliers/${supplierId}/orders`
  );
  const orderDate = new Date();
  const orderRef = await addDoc(ordersCollection, {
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
  const supplierRef = doc(firestore, 'suppliers', supplierId);
  await updateDoc(supplierRef, {
    ...data,
    updatedAt: serverTimestamp()
  });
  const updatedDoc = await getDoc(supplierRef);
  if (updatedDoc.exists()) {
    // Note: this won't return orders, as they are a subcollection
    return { id: updatedDoc.id, ...updatedDoc.data() } as Supplier;
  }
  return null;
}

export async function deleteSupplierById(supplierId: string): Promise<void> {
  const firestore = getAdminFirestore();
  const supplierRef = doc(firestore, 'suppliers', supplierId);
  
  // We need to recursively delete subcollections.
  const ordersCollection = collection(firestore, `suppliers/${supplierId}/orders`);
  const ordersSnapshot = await getDocs(ordersCollection);
  
  const batch = writeBatch(firestore);

  for (const orderDoc of ordersSnapshot.docs) {
    // There isn't an items subcollection in the current model, but if there were,
    // you would delete it here.
    batch.delete(orderDoc.ref);
  }

  // Finally, delete the supplier itself
  batch.delete(supplierRef);
  
  await batch.commit();
}
