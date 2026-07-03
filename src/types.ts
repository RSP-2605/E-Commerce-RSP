/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Admin' | 'Customer' | 'Vendor';

export interface Address {
  id: string;
  title: string; // e.g., 'Home', 'Office'
  fullName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  addresses: Address[];
  wishlist: string[]; // Product IDs
  compareList: string[]; // Product IDs
  createdAt: string;
}

export interface ProductSpec {
  name: string;
  value: string;
}

export interface ProductFAQ {
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  brandId: string;
  price: number;
  oldPrice?: number;
  images: string[];
  rating: number;
  ratingCount: number;
  specs: ProductSpec[];
  sku: string;
  stock: number;
  sizes?: string[];
  colors?: string[];
  tags: string[];
  isFeatured: boolean;
  hasVariants: boolean;
  faqs: ProductFAQ[];
}

export interface Category {
  id: string;
  name: string;
  description: string;
  slug: string;
  image: string;
}

export interface Brand {
  id: string;
  name: string;
  description: string;
  slug: string;
  logo: string;
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minCartAmount: number;
  maxDiscount?: number;
  expiryDate: string;
  active: boolean;
}

export interface CartItem {
  id: string; // unique cart item instance ID
  productId: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Returned';

export interface TimelineEvent {
  title: string;
  description: string;
  timestamp: string;
}

export interface PaymentDetails {
  id: string;
  method: 'Card' | 'UPI' | 'Wallet' | 'NetBanking' | 'COD';
  transactionId: string;
  referenceNumber: string;
  status: 'Pending' | 'Success' | 'Failed' | 'Cancelled';
  log?: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  paymentDetails: PaymentDetails;
  shippingAddress: Address;
  createdAt: string;
  trackingNumber: string;
  timeline: TimelineEvent[];
}

export interface Blog {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  image: string;
  category: string;
  createdAt: string;
  readTime: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  subject: string;
  category: string;
  message: string;
  status: 'Open' | 'In-Progress' | 'Resolved' | 'Closed';
  createdAt: string;
  replies: {
    senderName: string;
    message: string;
    createdAt: string;
  }[];
}

export interface AuditLog {
  id: string;
  action: string;
  performedBy: string; // email/name
  timestamp: string;
  details: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}
