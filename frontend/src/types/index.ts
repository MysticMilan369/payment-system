export interface User {
  id: string;
  username: string;
  email: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  type: "product" | "service" | "subscription";
  stock?: number;
  active: boolean;
  imageUrl?: string;
}

export interface CartItem {
  _id: string;
  productId: string;
  quantity: number;
  product: {
    _id: string;
    name: string;
    price: number;
    imageUrl?: string;
    stock?: number;
  };
}

export interface Order {
  _id: string;
  orderId: string;
  userId: string;
  totalAmount: number;
  status: string;
  __v: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  _id: string;
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Payment {
  _id: string;
  paymentId: string;
  orderId: string;
  provider: "esewa" | "khalti";
  amount: number;
  status: string;
  refId?: string;
  createdAt: string;
}
