'use server';

import { revalidatePath } from 'next/cache';
import {
  addOrderToSupplier,
  addSupplier,
  deleteSupplierById,
  updateSupplierDetails,
} from './data';
import type { Order, Supplier } from './types';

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
    console.error('Error in createSupplier action:', error);
    return {
      success: false,
      message: 'Error al registrar el proveedor. Verifique la consola del servidor para más detalles.',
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
        console.error('Error in createOrder action:', error);
        return {
            success: false,
            message: 'Error al guardar el nuevo pedido. Verifique la consola del servidor para más detalles.',
        };
    }
}

export async function updateSupplier(
  supplierId: string,
  data: Partial<Pick<Supplier, 'name' | 'contact' | 'phone'>>
) {
  try {
    const updatedSupplier = await updateSupplierDetails(supplierId, data);
    if (!updatedSupplier) throw new Error('Supplier not found after update.');
    revalidatePath('/dashboard');
    return {
      success: true,
      message: `Detalles de ${updatedSupplier.name} actualizados.`,
    };
  } catch (error) {
    console.error('Error in updateSupplier action:', error);
    return {
      success: false,
      message: 'Error al actualizar el proveedor. Verifique la consola del servidor para más detalles.',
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
    console.error('Error in deleteSupplier action:', error);
    return {
      success: false,
      message: 'Error al eliminar el proveedor. Verifique la consola del servidor para más detalles.',
    };
  }
}
