export type DestinationCategory = 'Semua' | 'Alam' | 'Budaya' | 'Bahari' | 'Rekreasi' | 'Petualangan';

export interface Destination {
  id: string;
  name: string;
  slug: string;
  category: 'Alam' | 'Budaya' | 'Bahari' | 'Rekreasi' | 'Petualangan';
  location: string;
  city: string;
  province: string;
  price: number;
  rating: number;
  reviewCount: number;
  thumbnail: string;
  images: string[];
  description: string;
  highlights: string[];
  facilities: string[];
  operatingHours: string;
  terms: string[];
}

export interface CustomerData {
  fullName: string;
  email: string;
  phone: string;
  identityNumber?: string;
}

export interface OrderItem {
  destinationId: string;
  destinationName: string;
  destinationLocation: string;
  destinationThumbnail: string;
  visitDate: string;
  ticketQuantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  orderId: string;
  item: OrderItem;
  customer: CustomerData;
  visitors: string[];
  paymentMethod?: string;
  paymentStatus: 'UNPAID' | 'PAID' | 'EXPIRED' | 'CANCELLED';
  createdAt: string;
  ticketCode?: string;
}

export type TicketStatus = 'VALID' | 'SUDAH DIGUNAKAN' | 'TIDAK VALID';

export interface Ticket {
  ticketCode: string;
  orderId: string;
  userId?: string;
  destinationId: string;
  destinationName: string;
  destinationLocation: string;
  destinationThumbnail: string;
  visitDate: string;
  ticketQuantity: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  visitors: string[];
  totalPrice: number;
  paymentMethod: string;
  status: TicketStatus;
  createdAt: string;
  usedAt?: string;
  validatedBy?: string;
}

export interface ValidationHistoryItem {
  ticketCode: string;
  destinationName: string;
  customerName: string;
  ticketQuantity: number;
  validatedAt: string;
  status: TicketStatus;
}

export type XenditPaymentMethodType = 'VIRTUAL_ACCOUNT' | 'EWALLET' | 'INVOICE' | 'RETAIL_OUTLET';
export type XenditPaymentStatus = 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED';

export interface XenditPayment {
  id: string;
  orderId: string;
  externalId: string;
  xenditInvoiceId?: string;
  paymentMethodType: XenditPaymentMethodType;
  paymentChannel: string;
  amount: number;
  status: XenditPaymentStatus;
  payerEmail?: string;
  paymentDetails?: Record<string, unknown>;
  paidAt?: string;
  createdAt: string;
}
