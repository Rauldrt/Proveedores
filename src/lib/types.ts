export interface OrderItem {
    id: string;
    product: string;
    quantity: number;
}

export interface Order {
    id: string;
    date: string | Date; // Server timestamp will be a Date object or a string after formatting.
    items: Omit<OrderItem, 'price'>[];
}

export interface Supplier {
    id: string;
    name: string;
    contact: string;
    phone: string;
    orders: Order[];
    userId: string; // Add userId to associate with a user
}
