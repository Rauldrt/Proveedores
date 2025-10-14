export interface OrderItem {
    id: string;
    product: string;
    quantity: number;
    price: number;
}

export interface Order {
    id: string;
    date: string;
    items: Omit<OrderItem, 'price'>[];
}

export interface Supplier {
    id: string;
    name: string;
    contact: string;
    phone: string;
    orders: Order[];
}
