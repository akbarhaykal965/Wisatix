import { useState, useEffect, useCallback } from 'react';
import { Ticket, Order, ValidationHistoryItem, TicketStatus } from '../types';
import {
  createOrderInSupabase,
  getOrderFromSupabase,
  processPaymentInSupabase,
  ProcessPaymentResult,
  getTicketByCodeFromSupabase,
  cancelOrExpireOrderInSupabase,
  inspectTicketInSupabase,
  checkInTicketInSupabase,
  rejectTicketInSupabase,
  getRecentTicketsFromSupabase,
  getValidationLogsFromSupabase,
} from '../services/orderTicketService';
import {
  getStoredOrders,
  getStoredOrderById,
  getStoredTickets,
  getStoredTicketByCode,
  getStoredHistory
} from '../utils/storage';

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>(() => getStoredTickets());
  const [orders, setOrders] = useState<Order[]>(() => getStoredOrders());
  const [validationHistory, setValidationHistory] = useState<ValidationHistoryItem[]>(() => getStoredHistory());
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Ambil data terbaru dari Supabase saat hook diinisialisasi
  useEffect(() => {
    let isMounted = true;

    const syncLiveSupabaseData = async () => {
      try {
        const [liveTickets, liveHistory] = await Promise.all([
          getRecentTicketsFromSupabase(),
          getValidationLogsFromSupabase(),
        ]);

        if (!isMounted) return;

        // Tampilkan kondisi data riil dari Supabase (termasuk jika masih kosong [])
        if (Array.isArray(liveTickets)) {
          setTickets(liveTickets);
        }
        if (Array.isArray(liveHistory)) {
          setValidationHistory(liveHistory);
        }
      } catch (err) {
        console.warn('[useTickets] Gagal menyinkronkan data langsung dari Supabase:', err);
      }
    };

    syncLiveSupabaseData();

    const handleStorageUpdate = () => {
      syncLiveSupabaseData();
    };

    window.addEventListener('wisatix_storage_updated', handleStorageUpdate);
    window.addEventListener('storage', handleStorageUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener('wisatix_storage_updated', handleStorageUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
    };
  }, []);

  // 1. Simpan order ke Supabase
  const saveOrder = useCallback(async (newOrder: Order): Promise<{ success: boolean; order?: Order; error?: string }> => {
    try {
      const res = await createOrderInSupabase({
        item: newOrder.item,
        customer: newOrder.customer,
        visitors: newOrder.visitors,
      });

      if (res.success && res.order) {
        const createdOrder = res.order;
        setOrders((prev) => [createdOrder, ...prev.filter((o) => o.orderId !== createdOrder.orderId)]);
        return { success: true, order: createdOrder };
      }
      return { success: false, error: res.error || 'Gagal menyimpan pesanan ke Supabase.' };
    } catch (err: unknown) {
      console.error('[useTickets] Error saat menyimpan pesanan ke Supabase:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Terjadi kesalahan sistem saat membuat pesanan.' };
    }
  }, []);

  // 2. Ambil detail order
  const getOrder = useCallback((orderId: string): Order | undefined => {
    if (!orderId) return undefined;
    const cleanId = orderId.trim();

    // Cek state & storage
    const foundInState = orders.find((o) => o.orderId.trim() === cleanId);
    if (foundInState) return foundInState;

    return getStoredOrderById(cleanId);
  }, [orders]);

  const getOrderAsync = useCallback(async (orderId: string): Promise<Order | null> => {
    if (!orderId) return null;
    return await getOrderFromSupabase(orderId);
  }, []);

  // 3. Proses pembayaran & penerbitan tiket
  const processPayment = useCallback(async (
    orderId: string,
    paymentMethod: string
  ): Promise<ProcessPaymentResult> => {
    setIsLoading(true);
    try {
      const res = await processPaymentInSupabase(orderId, paymentMethod);
      if (res.success) {
        if (res.ticket) {
          const newTicket = res.ticket;
          setTickets((prev) => [newTicket, ...prev.filter((t) => t.ticketCode !== newTicket.ticketCode)]);
        }
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? { ...o, paymentStatus: 'PAID', ticketCode: res.ticketCode } : o))
        );

        // Ambil data tiket terbaru dari Supabase secara asinkron
        getRecentTicketsFromSupabase().then((liveTickets: Ticket[]) => {
          if (Array.isArray(liveTickets)) {
            setTickets(liveTickets);
          }
        });
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  }, []);
  // 3b. Batalkan atau tandai kadaluarsa pesanan
  const cancelOrExpireOrder = useCallback(async (
    orderId: string,
    status: 'EXPIRED' | 'CANCELLED' = 'EXPIRED'
  ) => {
    const res = await cancelOrExpireOrderInSupabase(orderId, status);
    if (res.success) {
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, paymentStatus: status } : o))
      );
    }
    return res;
  }, []);


  // 4. Ambil tiket berdasarkan kode
  const getTicketByCode = useCallback((code: string): Ticket | undefined => {
    if (!code) return undefined;
    const cleanCode = code.trim().toUpperCase();

    const foundInState = tickets.find((t) => t.ticketCode.trim().toUpperCase() === cleanCode);
    if (foundInState) return foundInState;

    return getStoredTicketByCode(cleanCode);
  }, [tickets]);

  const getTicketByCodeAsync = useCallback(async (code: string): Promise<Ticket | null> => {
    if (!code) return null;
    return await getTicketByCodeFromSupabase(code);
  }, []);

  // 5. Inspeksi tiket (preview sebelum check-in)
  const inspectTicket = useCallback(async (code: string): Promise<{
    found: boolean;
    status: TicketStatus;
    ticket?: Ticket;
    message: string;
  }> => {
    return await inspectTicketInSupabase(code);
  }, []);

  // 6. Check-in tiket oleh petugas/admin
  const checkInTicket = useCallback(async (
    code: string,
    staffName: string = 'Petugas Loket'
  ): Promise<{
    success: boolean;
    ticket?: Ticket;
    message: string;
  }> => {
    const res = await checkInTicketInSupabase(code, staffName);
    if (res.success && res.ticket) {
      const updatedTicket = res.ticket;
      setTickets((prev) =>
        prev.map((t) => (t.ticketCode === updatedTicket.ticketCode ? updatedTicket : t))
      );

      // Perbarui riwayat validasi dari Supabase
      getValidationLogsFromSupabase().then((liveHistory) => {
        if (Array.isArray(liveHistory)) {
          setValidationHistory(liveHistory);
        }
      });
    }
    return res;
  }, []);
  // 6b. Tolak / hanguskan tiket oleh petugas/admin
  const rejectTicket = useCallback(async (
    code: string,
    reason?: string,
    staffName: string = 'Petugas Loket'
  ): Promise<{
    success: boolean;
    ticket?: Ticket;
    message: string;
  }> => {
    const res = await rejectTicketInSupabase(code, reason, staffName);
    if (res.success && res.ticket) {
      const updatedTicket = res.ticket;
      setTickets((prev) =>
        prev.map((t) => (t.ticketCode === updatedTicket.ticketCode ? updatedTicket : t))
      );

      // Perbarui riwayat validasi dari Supabase
      getValidationLogsFromSupabase().then((liveHistory) => {
        if (Array.isArray(liveHistory)) {
          setValidationHistory(liveHistory);
        }
      });
    }
    return res;
  }, []);


  return {
    tickets,
    orders,
    validationHistory,
    isLoading,
    saveOrder,
    getOrder,
    getOrderAsync,
    processPayment,
    cancelOrExpireOrder,
    getTicketByCode,
    getTicketByCodeAsync,
    inspectTicket,
    checkInTicket,
    rejectTicket,
  };
}
