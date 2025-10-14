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
  CollectionReference
} from 'firebase/firestore';
import type { Supplier, Order } from './types';
import { getAdminFirestore } from '@/firebase/admin';

async function getSuppliersCollection() {
    const firestore = getAdminFirestore();
    return collection(firestore, 'suppliers');
}

export async function getSuppliers(): Promise<Supplier[]> {
  const firestore = getAdminFirestore();
  const suppliersCollection = await getSuppliersCollection();
  const snapshot = await getDocs(query(suppliersCollection, orderBy('name')));
  const suppliers: Supplier[] = [];
  for (const supplierDoc of snapshot.docs) {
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
      return {
        id: orderDoc.id,
        ...data,
        date: (data.date as Timestamp).toDate().toLocaleDateString('es-ES'),
        items: data.items || [],
      };
    }) as Order[];

    suppliers.push({
      id: supplierDoc.id,
      ...supplierData,
      orders,
    });
  }
  return suppliers;
}

export async function addSupplier(
  data: Omit<Supplier, 'id' | 'orders'> & { orders: Omit<Order, 'id'>[] }
): Promise<Supplier> {
  const firestore = getAdminFirestore();
  const suppliersCollection = await getSuppliersCollection();
  const { orders, ...supplierData } = data;
  const newSupplierRef = doc(suppliersCollection);

  const batch = writeBatch(firestore);

  batch.set(newSupplierRef, {
    ...supplierData,
    createdAt: serverTimestamp(),
  });

  const newOrder = orders[0];
  if (newOrder) {
    const ordersCollection = collection(
      firestore,
      `suppliers/${newSupplierRef.id}/orders`
    );
    const orderRef = doc(ordersCollection);
    batch.set(orderRef, {
      ...newOrder,
      date: new Date(),
    });
    
    await batch.commit();

    return {
      id: newSupplierRef.id,
      ...supplierData,
      orders: [
        {
          ...newOrder,
          id: orderRef.id,
          date: new Date().toLocaleDateString('es-ES'),
        },
      ],
    };
  }
  
  await batch.commit();
  return {
    id: newSupplierRef.id,
    ...supplierData,
    orders: [],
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
  const orderRef = await addDoc(ordersCollection, {
    ...orderData,
    date: new Date(),
  });

  return {
    id: orderRef.id,
    ...orderData,
    date: new Date().toLocaleDateString('es-ES'),
  };
}

export async function updateSupplierDetails(
  supplierId: string,
  data: Partial<Pick<Supplier, 'name' | 'contact' | 'phone'>>
): Promise<Supplier | null> {
  const firestore = getAdminFirestore();
  const supplierRef = doc(firestore, 'suppliers', supplierId);
  await updateDoc(supplierRef, data);
  const updatedDoc = await getDoc(supplierRef);
  if (updatedDoc.exists()) {
    return { id: updatedDoc.id, ...updatedDoc.data() } as Supplier;
  }
  return null;
}

export async function deleteSupplierById(supplierId: string): Promise<void> {
  const firestore = getAdminFirestore();
  const supplierRef = doc(firestore, 'suppliers', supplierId);
  await deleteDoc(supplierRef);
}
