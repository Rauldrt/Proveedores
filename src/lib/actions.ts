'use server';

import { revalidatePath } from 'next/cache';
import {
  addOrderToSupplier,
  addSupplier,
  deleteSupplierById,
  updateSupplierDetails,
} from './data';
import type { Order, Supplier } from './types';
import {
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
  setDocumentNonBlocking,
  updateDocumentNonBlocking,
} from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { getAdminFirestore } from '@/firebase/admin';

export async function createSupplier(
  data: Omit<Supplier, 'id' | 'orders'> & { orders: Omit<Order, 'id'>[] }
) {
  try {
    const newSupplier = await addSupplier(data);
    revalidatePath('/dashboard');
    return {
      success: true,
      message: `Proveedor "${newSupplier.name}" registrado con éxito.`,
      supplier: newSupplier,
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      message: 'Error al registrar el proveedor.',
    };
  }
}

export async function createOrder(supplierId: string, orderData: Omit<Order, 'id'>) {
    try {
        const newOrder = await addOrderToSupplier(supplierId, orderData);
        revalidatePath('/dashboard');
        return {
            success: true,
            message: 'Nuevo pedido guardado con éxito.',
            order: newOrder,
        };
    } catch(error) {
        console.error(error);
        return {
            success: false,
            message: 'Error al guardar el nuevo pedido.',
        };
    }
}

export async function updateSupplier(
  supplierId: string,
  data: Partial<Pick<Supplier, 'name' | 'contact' | 'phone'>>
) {
  try {
    const updatedSupplier = await updateSupplierDetails(supplierId, data);
    if (!updatedSupplier) throw new Error('Supplier not found');
    revalidatePath('/dashboard');
    return {
      success: true,
      message: `Detalles de ${updatedSupplier.name} actualizados.`,
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      message: 'Error al actualizar el proveedor.',
    };
  }
}

export async function deleteSupplier(supplierId: string) {
  try {
    await deleteSupplierById(supplierId);
    revalidatePath('/dashboard');
    return {
      success: true,
      message: 'Proveedor eliminado.',
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      message: 'Error al eliminar el proveedor.',
    };
  }
}
