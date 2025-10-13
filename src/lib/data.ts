import type { Supplier, Order, OrderItem } from './types';

const generateId = (prefix = 'ID') => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

const generateMockOrders = (num: number): Order[] => {
    return Array.from({ length: num }, (_, i) => ({
        id: generateId('ORD'),
        date: new Date(Date.now() - (i * 86400000 * Math.floor(Math.random() * 30))).toLocaleDateString('es-ES'),
        items: Array.from({ length: Math.floor(Math.random() * 5) + 2 }, (_, j): OrderItem => ({
            id: generateId('IT'),
            product: `Artículo de Prueba ${j + 1}`,
            quantity: Math.floor(Math.random() * 10) + 1,
            price: parseFloat((Math.random() * 50 + 5).toFixed(2)),
        })),
    }));
};

let suppliers: Supplier[] = [
    {
        id: 'S101',
        name: 'Tech Solutions Global',
        contact: 'Ana Gómez',
        phone: '555-1234',
        orders: generateMockOrders(3),
    },
    {
        id: 'S102',
        name: 'Hardware Express',
        contact: 'Juan Pérez',
        phone: '555-5678',
        orders: generateMockOrders(5),
    },
     {
        id: 'S103',
        name: 'Oficina Central',
        contact: 'Carlos Ruiz',
        phone: '555-8765',
        orders: generateMockOrders(2),
    },
];

// Simulate API latency
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function getSuppliers(): Promise<Supplier[]> {
    await delay(50);
    return JSON.parse(JSON.stringify(suppliers));
}

export async function getSupplierById(id: string): Promise<Supplier | undefined> {
    await delay(50);
    return suppliers.find(s => s.id === id);
}

export async function addSupplier(data: Omit<Supplier, 'id'>): Promise<Supplier> {
    await delay(100);
    const newSupplier: Supplier = {
        ...data,
        id: generateId('S'),
    };
    suppliers.push(newSupplier);
    return newSupplier;
}

export async function addOrderToSupplier(supplierId: string, orderData: Omit<Order, 'id'>): Promise<Order> {
    await delay(100);
    const supplierIndex = suppliers.findIndex(s => s.id === supplierId);
    if (supplierIndex === -1) {
        throw new Error("Supplier not found");
    }
    const newOrder: Order = {
        ...orderData,
        id: generateId('ORD'),
    };
    suppliers[supplierIndex].orders.unshift(newOrder); // Add to the beginning
    return newOrder;
}

export async function updateSupplierDetails(id: string, data: Partial<Supplier>): Promise<Supplier | null> {
    await delay(100);
    const supplierIndex = suppliers.findIndex(s => s.id === id);
    if (supplierIndex !== -1) {
        suppliers[supplierIndex] = { ...suppliers[supplierIndex], ...data };
        return suppliers[supplierIndex];
    }
    return null;
}

export async function deleteSupplierById(id: string): Promise<void> {
    await delay(100);
    const initialLength = suppliers.length;
    suppliers = suppliers.filter(s => s.id !== id);
    if (suppliers.length === initialLength) {
        throw new Error("Supplier not found");
    }
}
