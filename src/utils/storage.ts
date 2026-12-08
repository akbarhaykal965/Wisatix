import { Order, Ticket, ValidationHistoryItem } from '../types';

export const STORAGE_KEY_TICKETS = 'wisatix_tickets_v1';
export const STORAGE_KEY_ORDERS = 'wisatix_orders_v1';
export const STORAGE_KEY_HISTORY = 'wisatix_history_v1';

// Seed sample tickets (dikosongkan untuk produksi)
export const INITIAL_SEED_TICKETS: Ticket[] = [];

export const INITIAL_SEED_HISTORY: ValidationHistoryItem[] = [
];

// Helper to notify active tabs/components
function notifyStorageUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('wisatix_storage_updated'));
  }
}

// ---------------- ORDERS ---------------- //

export function getStoredOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ORDERS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to get stored orders:', e);
    return [];
  }
}

export function getStoredOrderById(orderId: string): Order | undefined {
  if (!orderId) return undefined;
  const cleanId = orderId.trim();
  const orders = getStoredOrders();
  return orders.find(o => o.orderId.trim() === cleanId);
}

export function saveOrderToStorage(order: Order): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getStoredOrders();
    const updated = [order, ...current.filter(o => o.orderId.trim() !== order.orderId.trim())];
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
    notifyStorageUpdate();
  } catch (e) {
    console.error('Failed to save order to localStorage:', e);
  }
}
export function updateOrderStatusInStorage(orderId: string, status: 'UNPAID' | 'PAID' | 'EXPIRED' | 'CANCELLED'): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getStoredOrders();
    const updated = current.map(o =>
      o.orderId.trim() === orderId.trim()
        ? { ...o, paymentStatus: status }
        : o
    );
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
    if (status === 'EXPIRED' || status === 'CANCELLED') {
      sessionStorage.removeItem('wisatix_booking_temp');
    }
    notifyStorageUpdate();
  } catch (e) {
    console.error('Failed to update order status in localStorage:', e);
  }
}


// ---------------- TICKETS ---------------- //

export function getStoredTickets(): Ticket[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TICKETS);
    if (raw) {
      return JSON.parse(raw);
    }
    return [];
  } catch (e) {
    console.error('Failed to get stored tickets:', e);
    return [];
  }
}

export function getStoredTicketByCode(ticketCode: string): Ticket | undefined {
  if (!ticketCode) return undefined;
  const cleanCode = ticketCode.trim().toUpperCase();
  const tickets = getStoredTickets();
  return tickets.find(t => t.ticketCode.trim().toUpperCase() === cleanCode);
}

export function saveTicketToStorage(ticket: Ticket): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getStoredTickets();
    const updated = [ticket, ...current.filter(t => t.ticketCode.trim().toUpperCase() !== ticket.ticketCode.trim().toUpperCase())];
    localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(updated));
    notifyStorageUpdate();
  } catch (e) {
    console.error('Failed to save ticket to localStorage:', e);
  }
}

export function updateStoredTicket(updatedTicket: Ticket): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getStoredTickets();
    const updated = current.map(t => 
      t.ticketCode.trim().toUpperCase() === updatedTicket.ticketCode.trim().toUpperCase() 
        ? updatedTicket 
        : t
    );
    localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(updated));
    notifyStorageUpdate();
  } catch (e) {
    console.error('Failed to update ticket in localStorage:', e);
  }
}

// ---------------- VALIDATION HISTORY ---------------- //

export function getStoredHistory(): ValidationHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (raw) {
      return JSON.parse(raw);
    }
    return [];
  } catch (e) {
    console.error('Failed to get stored history:', e);
    return [];
  }
}

export function saveHistoryItemToStorage(item: ValidationHistoryItem): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getStoredHistory();
    const updated = [item, ...current];
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
    notifyStorageUpdate();
  } catch (e) {
    console.error('Failed to save history to localStorage:', e);
  }
}

// ---------------- CLEAR / RESET ---------------- //

export function resetAllStorageData(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY_TICKETS);
    localStorage.removeItem(STORAGE_KEY_ORDERS);
    localStorage.removeItem(STORAGE_KEY_HISTORY);
    notifyStorageUpdate();
  } catch (e) {
    console.error('Failed to reset storage:', e);
  }
}
