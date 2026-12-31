import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession['user'];
  }

  interface User {
    role: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: string;
  }
}

export type ProductStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: ProductStatus;
  categoryId: string;
  fabric: string | null;
  careInstructions: string | null;
  setContents: string | null;
  category: Category;
  variants: ProductVariant[];
  images: ProductImage[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  type: string;
  isVisible: boolean;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  size: string;
  color: string;
  pattern: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  dimensions: Record<string, string> | null;
  weight: number | null;
  isActive: boolean;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  alt: string | null;
  sortOrder: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  email: string;
  phone: string | null;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
  shippingAddress: ShippingAddress;
  billingAddress: ShippingAddress | null;
  notes: string | null;
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  variantId: string;
  quantity: number;
  price: number;
  total: number;
  variant: ProductVariant;
}

export interface ShippingAddress {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
}

export interface CartItem {
  variantId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    images: ProductImage[];
  };
  variant: ProductVariant;
}

export interface Setting {
  id: string;
  key: string;
  value: string;
  type: string;
  group: string;
  label: string | null;
}

export interface StoreSettings {
  currency: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  fulfillmentMessage: string;
  shippingRate: number;
  freeShippingThreshold: number;
  taxRate: number;
}