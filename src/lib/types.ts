import { Timestamp } from "firebase/firestore";

export interface OrderItem {
    id: string;
    product: string;
    quantity: number;
}

export interface Order {
    id: string;
    date: string | Date | Timestamp;
    items: Omit<OrderItem, 'price'>[];
}

export interface Supplier {
    id: string;
    name: string;
    contact: string;
    phone: string;
    orders: Order[];
}
