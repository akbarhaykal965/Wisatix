import { supabase } from '../lib/supabaseClient';
import { Order, OrderItem, Ticket, ValidationHistoryItem, TicketStatus, CustomerData } from '../types';
import { DUMMY_DESTINATIONS } from '../data/dummyDestinations';
import {
  saveOrderToStorage,
  getStoredOrderById,
  saveTicketToStorage,
  getStoredTicketByCode,
  updateStoredTicket,
  saveHistoryItemToStorage,
  getStoredTickets,
  getStoredHistory,
  updateOrderStatusInStorage,
} from '../utils/storage';

/**
 * Helper untuk memetakan row public.tickets dari Supabase ke model Ticket frontend
 */
export function mapRowToTicket(row: Record<string, unknown>): Ticket {
  const dest = (row.destinations && typeof row.destinations === 'object' ? row.destinations : {}) as Record<string, unknown>;
  return {
    ticketCode: String(row.ticket_code || ''),
    orderId: String(row.order_id || ''),
    destinationId: String(row.destination_id || ''),
    destinationName: String(dest.name || 'Destinasi Wisata'),
    destinationLocation: String(dest.location || dest.city || 'Indonesia'),
    destinationThumbnail: String(dest.image_url || dest.thumbnail || 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1000&q=80'),
    visitDate: String(row.visit_date || ''),
    ticketQuantity: Number(row.ticket_quantity) || 1,
    customerName: String(row.customer_name || ''),
    customerEmail: String(row.customer_email || ''),
    customerPhone: String(row.customer_phone || ''),
    visitors: Array.isArray(row.visitors) ? (row.visitors as string[]) : [],
    totalPrice: Number(row.total_price) || 0,
    paymentMethod: String(row.payment_method || 'Online Payment'),
    status: (row.status as TicketStatus) || 'VALID',
    createdAt: String(row.created_at || new Date().toISOString()),
    usedAt: row.used_at ? String(row.used_at) : undefined,
    validatedBy: row.validated_by ? String(row.validated_by) : undefined,
  };
}

/**
 * Helper untuk memastikan destinationId adalah UUID valid di Supabase database.
 * Jika berupa slug atau ID dummy (misal 'borobudur-temple'), dicari UUID aslinya.
 */
export async function resolveDestinationUuid(destinationIdOrSlug: string): Promise<{
  uuid: string;
  name: string;
  location: string;
  thumbnail: string;
  slug: string;
}> {
  const cleanId = (destinationIdOrSlug || '').trim();
  const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanId);

  // Cari dulu destinasi di DUMMY_DESTINATIONS
  const dummyMatch = DUMMY_DESTINATIONS.find(
    (d) => d.id === cleanId || d.slug === cleanId || d.name.toLowerCase() === cleanId.toLowerCase()
  );

  const fallbackName = dummyMatch?.name || cleanId || 'Destinasi Wisata';
  const fallbackLocation = dummyMatch?.location || 'Indonesia';
  const fallbackThumbnail = dummyMatch?.thumbnail || '';
  const targetSlug = dummyMatch?.slug || cleanId;

  try {
    // 1. Coba cari di database Supabase berdasarkan UUID atau Slug
    let query = supabase.from('destinations').select('id, name, location, image_url, slug');
    if (isUUID) {
      query = query.or(`id.eq.${cleanId},slug.eq.${targetSlug}`);
    } else {
      query = query.eq('slug', targetSlug);
    }

    const { data } = await query.maybeSingle();
    if (data) {
      return {
        uuid: data.id,
        name: dummyMatch?.name || data.name,
        location: dummyMatch?.location || data.location || 'Indonesia',
        thumbnail: dummyMatch?.thumbnail || data.image_url || '',
        slug: data.slug || targetSlug,
      };
    }

    // 2. Fallback: Ambil destinasi aktif pertama dari database HANYA untuk memenuhi constraint foreign key Postgres
    const { data: firstDest } = await supabase
      .from('destinations')
      .select('id, name, location, image_url')
      .eq('status', 'active')
      .limit(1)
      .maybeSingle();

    if (firstDest) {
      return {
        uuid: firstDest.id,
        name: fallbackName,
        location: fallbackLocation,
        thumbnail: fallbackThumbnail || firstDest.image_url || '',
        slug: targetSlug,
      };
    }
  } catch (err) {
    console.warn('[orderService] resolveDestinationUuid notice:', err);
  }

  return {
    uuid: cleanId,
    name: fallbackName,
    location: fallbackLocation,
    thumbnail: fallbackThumbnail,
    slug: targetSlug,
  };
}

/**
 * 1. MEMBUAT ORDER & ORDER_ITEMS DI SUPABASE (public.orders & public.order_items)
 */
export async function createOrderInSupabase(params: {
  item: OrderItem;
  customer: CustomerData;
  visitors: string[];
}): Promise<{ success: boolean; order?: Order; dbOrderId?: string; error?: string }> {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        success: false,
        error: 'Sesi login tidak valid. Silakan masuk terlebih dahulu untuk memesan tiket.',
      };
    }

    // 1. Resolve UUID destinasi untuk foreign key
    const dest = await resolveDestinationUuid(params.item.destinationId);

    // 2. Generate Nomor Pesanan Unik: ORD-YYMMDD-XXXX
    const now = new Date();
    const datePart = `${now.getFullYear().toString().slice(-2)}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}`;
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `ORD-${datePart}-${randomSuffix}`;

    // 3. Simpan ke public.orders
    const orderPayload = {
      order_number: orderNumber,
      user_id: user.id,
      customer_name: params.customer.fullName.trim(),
      customer_email: user.email || params.customer.email.trim(),
      customer_phone: params.customer.phone.trim(),
      identity_number: params.customer.identityNumber?.trim() || null,
      visitors: params.visitors.map((v) => v.trim()),
      total_amount: Number(params.item.totalPrice),
      payment_status: 'UNPAID',
      payment_method: null,
    };

    const { data: createdOrder, error: orderError } = await supabase
      .from('orders')
      .insert(orderPayload)
      .select()
      .single();

    if (orderError || !createdOrder) {
      console.error('[orderService] Gagal insert public.orders:', orderError?.message);
      return {
        success: false,
        error: orderError?.message || 'Gagal menyimpan pesanan ke database Supabase.',
      };
    }

    // 4. Simpan ke public.order_items
    const itemPayload = {
      order_id: createdOrder.id,
      destination_id: dest.uuid,
      visit_date: params.item.visitDate,
      ticket_quantity: Number(params.item.ticketQuantity),
      unit_price: Number(params.item.unitPrice),
      subtotal: Number(params.item.totalPrice),
    };

    const { error: itemError } = await supabase
      .from('order_items')
      .insert(itemPayload);

    if (itemError) {
      console.error('[orderService] Gagal insert public.order_items:', itemError.message);
      return {
        success: false,
        error: `Pesanan dibuat (#${createdOrder.order_number}), namun rincian item gagal disimpan: ${itemError.message}. Silakan hubungi admin atau buat pesanan baru.`,
      };
    }

    // Bentuk objek Order frontend - Selalu utamakan data asli destinasi yang dipesan pengunjung!
    const mappedOrder: Order = {
      orderId: createdOrder.order_number,
      item: {
        ...params.item,
        destinationId: params.item.destinationId || dest.slug || dest.uuid,
        destinationName: params.item.destinationName || dest.name,
        destinationLocation: params.item.destinationLocation || dest.location,
        destinationThumbnail: params.item.destinationThumbnail || dest.thumbnail,
      },
      customer: {
        fullName: createdOrder.customer_name,
        email: createdOrder.customer_email,
        phone: createdOrder.customer_phone,
        identityNumber: createdOrder.identity_number || undefined,
      },
      visitors: createdOrder.visitors,
      paymentStatus: 'UNPAID',
      createdAt: createdOrder.created_at,
    };
    // Mirror simpan ke storage untuk kelancaran sinkronisasi tampilan
    saveOrderToStorage(mappedOrder);

    return {
      success: true,
      order: mappedOrder,
      dbOrderId: createdOrder.id,
    };
  } catch (err: unknown) {
    console.error('[orderService] Error saat membuat order:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Terjadi kesalahan sistem saat membuat pesanan.',
    };
  }
}

/**
 * 2. MENGAMBIL DETAIL ORDER DARI SUPABASE (Berdasarkan order_number atau id)
 */
export async function getOrderFromSupabase(orderIdOrNumber: string): Promise<Order | null> {
  if (!orderIdOrNumber) return null;
  const clean = orderIdOrNumber.trim();
  const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);

  try {
    let query = supabase
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          destinations (*)
        )
      `);

    if (isUUID) {
      query = query.or(`id.eq.${clean},order_number.eq.${clean}`);
    } else {
      query = query.eq('order_number', clean);
    }

    const { data, error } = await query.maybeSingle();

    if (!error && data) {
      const firstItem = data.order_items?.[0] || {};
      const dest = firstItem.destinations || {};
      const stored = getStoredOrderById(clean);

      // Prioritaskan data destinasi asli dari stored item atau DUMMY_DESTINATIONS
      // agar fallback FK database tidak pernah menimpa nama/foto destinasi yang sebenarnya dipesan!
      const originalDestId = stored?.item?.destinationId || '';
      const dummyMatch = originalDestId || firstItem.destination_id
        ? DUMMY_DESTINATIONS.find(
            (d) =>
              d.id === originalDestId ||
              d.slug === originalDestId ||
              (dest.slug && (d.slug === dest.slug || d.id === dest.slug))
          )
        : null;

      const trueName = stored?.item?.destinationName || (dummyMatch && originalDestId ? dummyMatch.name : dest.name) || 'Destinasi Wisata';
      const trueLoc = stored?.item?.destinationLocation || (dummyMatch && originalDestId ? dummyMatch.location : dest.location) || 'Indonesia';
      const trueThumb = stored?.item?.destinationThumbnail || (dummyMatch && originalDestId ? dummyMatch.thumbnail : dest.image_url) || '';
      const trueId = stored?.item?.destinationId || dummyMatch?.id || firstItem.destination_id || '';

      const order: Order = {
        orderId: data.order_number,
        item: {
          destinationId: trueId,
          destinationName: trueName,
          destinationLocation: trueLoc,
          destinationThumbnail: trueThumb,
          visitDate: firstItem.visit_date || stored?.item?.visitDate || new Date().toISOString().split('T')[0],
          ticketQuantity: Number(firstItem.ticket_quantity) || stored?.item?.ticketQuantity || 1,
          unitPrice: Number(firstItem.unit_price) || stored?.item?.unitPrice || 0,
          totalPrice: Number(firstItem.subtotal) || Number(data.total_amount) || stored?.item?.totalPrice || 0,
        },
        customer: {
          fullName: data.customer_name,
          email: data.customer_email,
          phone: data.customer_phone,
          identityNumber: data.identity_number || undefined,
        },
        visitors: Array.isArray(data.visitors) ? data.visitors : [],
        paymentMethod: data.payment_method || undefined,
        paymentStatus: (['UNPAID', 'PAID', 'EXPIRED', 'CANCELLED'].includes(data.payment_status) ? data.payment_status : 'UNPAID') as Order['paymentStatus'],
        createdAt: data.created_at,
      };

      // Sinkronkan kembali ke storage agar selalu konsisten
      saveOrderToStorage(order);
      return order;
    }
    if (error) {
      console.warn('[orderService] Supabase getOrder notice:', error.message);
    }
    const stored = getStoredOrderById(clean);
    if (stored) return stored;
    return null;
  } catch (err) {
    console.warn('[orderService] Exception Supabase getOrder:', err);
    const stored = getStoredOrderById(clean);
    if (stored) return stored;
    return null;
  }
}
/**
 * 2b. MEMBATALKAN ATAU MENANDAI KADALUARSA PESANAN (EXPIRED / CANCELLED)
 * Hanya berlaku jika status pesanan masih UNPAID (tidak dapat membatalkan pesanan PAID).
 */
export async function cancelOrExpireOrderInSupabase(
  orderIdOrNumber: string,
  newStatus: 'EXPIRED' | 'CANCELLED' = 'EXPIRED'
): Promise<{ success: boolean; status: 'EXPIRED' | 'CANCELLED' | 'PAID' | 'UNPAID'; message: string }> {
  if (!orderIdOrNumber) return { success: false, status: 'UNPAID', message: 'Nomor pesanan tidak valid.' };
  const clean = orderIdOrNumber.trim();

  try {
    // 1. Cek status terkini dari database
    const order = await getOrderFromSupabase(clean);
    if (!order) {
      updateOrderStatusInStorage(clean, newStatus);
      return { success: true, status: newStatus, message: 'Pesanan telah dibatalkan di penyimpanan lokal.' };
    }

    if (order.paymentStatus === 'PAID') {
      return {
        success: false,
        status: 'PAID',
        message: 'Pesanan telah berhasil dibayar dan tidak dapat dibatalkan.',
      };
    }

    // 2. Update status ke Supabase jika masih UNPAID
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);
    let query = supabase.from('orders').update({ payment_status: newStatus }).eq('payment_status', 'UNPAID');
    if (isUUID) {
      query = query.or(`id.eq.${clean},order_number.eq.${clean}`);
    } else {
      query = query.eq('order_number', clean);
    }

    const { error } = await query;
    if (error) {
      console.warn('[orderService] Supabase cancelOrExpireOrder notice:', error.message);
    }

    // 3. Update status di local storage & bersihkan session storage
    updateOrderStatusInStorage(order.orderId, newStatus);

    return {
      success: true,
      status: newStatus,
      message: newStatus === 'EXPIRED'
        ? 'Waktu pembayaran telah habis. Pesanan otomatis dibatalkan.'
        : 'Pesanan tiket telah berhasil dibatalkan.',
    };
  } catch (err: unknown) {
    console.warn('[orderService] Exception cancelOrExpireOrder:', err);
    updateOrderStatusInStorage(clean, newStatus);
    return { success: true, status: newStatus, message: 'Status pesanan berhasil diperbarui.' };
  }
}


/**
 * 3. SIMULASI PEMBAYARAN & PENERBITAN TIKET RESMI DI SUPABASE
 * (Update public.orders ke PAID & Insert public.tickets)
 */
export interface ProcessPaymentResult {
  success: boolean;
  ticketCode?: string;
  ticket?: Ticket;
  fetchFailed?: boolean;
  alreadyPaid?: boolean;
  error?: string;
}

export async function processPaymentInSupabase(
  orderIdOrNumber: string,
  paymentMethod: string = 'Simulasi Pembayaran'
): Promise<ProcessPaymentResult> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Sesi login tidak valid. Silakan masuk terlebih dahulu.' };
    }

    if (!orderIdOrNumber || !orderIdOrNumber.trim()) {
      return { success: false, error: 'Nomor atau ID pesanan tidak valid.' };
    }

    // 1. Ambil data pesanan (dari Supabase atau local storage)
    const order = await getOrderFromSupabase(orderIdOrNumber);
    if (!order) {
      return { success: false, error: 'Pesanan tidak ditemukan di sistem database.' };
    }

    const orderNumber = order.orderId.trim();
    let primaryTicketCode: string | null = null;
    let verifiedTicket: Ticket | null = null;
    let isAlreadyPaid = false;

    // 2. Coba eksekusi RPC jika fungsi simulate_payment_and_issue_ticket ada di Supabase
    try {
      const { data: rpcRes, error: rpcErr } = await supabase.rpc('simulate_payment_and_issue_ticket', {
        p_order_number: orderNumber,
        p_payment_method: paymentMethod.trim() || 'Simulasi Pembayaran',
      });

      if (!rpcErr && rpcRes?.success && rpcRes?.primary_ticket_code) {
        primaryTicketCode = rpcRes.primary_ticket_code;
        isAlreadyPaid = !!rpcRes.already_paid;
        if (primaryTicketCode) {
          verifiedTicket = await getTicketByCodeFromSupabase(primaryTicketCode);
        }
      } else if (rpcErr) {
      }
    } catch (e) {
      console.warn('[orderService] Exception saat memanggil RPC Supabase, beralih ke simulasi prototipe:', e);
    }

    // 3. Fallback Simulasi Prototipe Mandiri (jika RPC belum dideploy di Supabase pengguna)
    if (!primaryTicketCode) {
      const now = new Date();
      const yy = now.getFullYear().toString().slice(-2);
      const mm = (now.getMonth() + 1).toString().padStart(2, '0');
      const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      primaryTicketCode = `WTX-${yy}${mm}-${randomPart}${randomSuffix}`.toUpperCase();

      // Coba perbarui status pesanan menjadi PAID di tabel Supabase public.orders
      try {
        await supabase
          .from('orders')
          .update({
            payment_status: 'PAID',
            payment_method: paymentMethod.trim() || 'Simulasi Pembayaran',
            paid_at: new Date().toISOString(),
          })
          .eq('order_number', orderNumber);
      } catch (errOrder) {
        console.warn('[orderService] Update orders table Supabase notice:', errOrder);
      }

      // Coba catat transaksi pembayaran ke tabel public.xendit_payments di Supabase
      try {
        const externalId = `XND-${orderNumber}-${Date.now().toString().slice(-4)}`;
        const xenditMethodType = paymentMethod.toUpperCase().includes('VIRTUAL')
          ? 'VIRTUAL_ACCOUNT'
          : paymentMethod.toUpperCase().includes('WALLET')
          ? 'EWALLET'
          : 'INVOICE';

        await supabase
          .from('xendit_payments')
          .insert({
            order_number: orderNumber,
            external_id: externalId,
            payment_method_type: xenditMethodType,
            amount: Number(order.item.totalPrice),
            status: 'PAID',
            payer_email: user.email || order.customer.email,
            paid_at: new Date().toISOString(),
            payment_details: {
              order_number: orderNumber,
              gateway: 'Xendit',
              customer_name: order.customer.fullName,
            },
          });
      } catch (errXendit) {
        console.warn('[orderService] Insert xendit_payments notice:', errXendit);
      }

      // Coba insert tiket ke tabel public.tickets di Supabase
      try {
        const dest = await resolveDestinationUuid(order.item.destinationId);
        const { data: ticketRow, error: ticketInsertErr } = await supabase
          .from('tickets')
          .insert({
            ticket_code: primaryTicketCode,
            user_id: user.id,
            destination_id: dest.uuid,
            visit_date: order.item.visitDate,
            ticket_quantity: Number(order.item.ticketQuantity),
            total_price: Number(order.item.totalPrice),
            payment_method: paymentMethod.trim() || 'Simulasi Pembayaran',
            customer_name: order.customer.fullName,
            customer_email: user.email || order.customer.email,
            customer_phone: order.customer.phone,
            visitors: order.visitors,
            status: 'VALID',
          })
          .select(`*, destinations (*)`)
          .maybeSingle();

        if (!ticketInsertErr && ticketRow) {
          verifiedTicket = mapRowToTicket(ticketRow);
        }
      } catch (errTicket) {
        console.warn('[orderService] Insert tickets table Supabase notice:', errTicket);
      }

      // Pastikan tiket resmi yang terbit tetap memuat destinasi asli pemesanan pengunjung
      const originalDest = DUMMY_DESTINATIONS.find(
        (d) => d.id === order.item.destinationId || d.slug === order.item.destinationId
      );
      const trueDestName = originalDest?.name || order.item.destinationName;
      const trueDestLoc = originalDest?.location || order.item.destinationLocation;
      const trueDestThumb = originalDest?.thumbnail || order.item.destinationThumbnail;
      const trueDestId = originalDest?.id || order.item.destinationId;

      const finalTicket: Ticket = verifiedTicket
        ? {
            ...verifiedTicket,
            destinationId: trueDestId,
            destinationName: trueDestName,
            destinationLocation: trueDestLoc,
            destinationThumbnail: trueDestThumb,
          }
        : {
            ticketCode: primaryTicketCode,
            orderId: orderNumber,
            userId: user.id,
            destinationId: trueDestId,
            destinationName: trueDestName,
            destinationLocation: trueDestLoc,
            destinationThumbnail: trueDestThumb,
            visitDate: order.item.visitDate,
            ticketQuantity: order.item.ticketQuantity,
            totalPrice: order.item.totalPrice,
            paymentMethod: paymentMethod.trim() || 'Simulasi Pembayaran',
            customerName: order.customer.fullName,
            customerEmail: order.customer.email,
            customerPhone: order.customer.phone,
            visitors: order.visitors,
            status: 'VALID',
            createdAt: new Date().toISOString(),
          };
      verifiedTicket = finalTicket;

      // Simpan tiket dan status order lunas ke storage lokal
      saveTicketToStorage(finalTicket);
      saveOrderToStorage({
        ...order,
        paymentStatus: 'PAID',
        paymentMethod: paymentMethod.trim() || 'Simulasi Pembayaran',
        ticketCode: primaryTicketCode,
      });
    }

    return {
      success: true,
      ticketCode: primaryTicketCode,
      ticket: verifiedTicket || undefined,
      alreadyPaid: isAlreadyPaid,
    };
  } catch (err: unknown) {
    console.error('[orderService] Error dalam pemrosesan pembayaran:', err);
    const errorMsg = err instanceof Error ? err.message : 'Terjadi kesalahan sistem saat memproses pembayaran.';
    return {
      success: false,
      error: errorMsg,
    };
  }
}

/**
 * 4. MENGAMBIL TIKET BERDASARKAN KODE DARI SUPABASE (public.tickets)
 */
export async function getTicketByCodeFromSupabase(ticketCode: string): Promise<Ticket | null> {
  if (!ticketCode) return null;
  const cleanCode = ticketCode.trim().toUpperCase();

  try {
    const { data, error } = await supabase
      .from('tickets')
      .select(`
        *,
        destinations (*)
      `)
      .eq('ticket_code', cleanCode)
      .maybeSingle();

    if (!error && data) {
      return mapRowToTicket(data as Record<string, unknown>);
    }
  } catch (err: unknown) {
    console.warn('[orderService] Supabase getTicketByCode notice:', err);
  }

  // Fallback ke penyimpanan lokal untuk prototipe
  const stored = getStoredTicketByCode(cleanCode);
  return stored || null;
}

/**
 * 5. INSPEKSI TIKET (Pemeriksaan status tanpa mengubah data)
 */
export async function inspectTicketInSupabase(code: string): Promise<{
  found: boolean;
  status: TicketStatus;
  ticket?: Ticket;
  message: string;
  isError?: boolean;
}> {
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode) {
    return {
      found: false,
      status: 'TIDAK VALID',
      message: 'Kode tiket tidak boleh kosong.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('tickets')
      .select(`
        *,
        destinations (*)
      `)
      .eq('ticket_code', cleanCode)
      .maybeSingle();

    if (!error && data) {
      const ticket = mapRowToTicket(data as Record<string, unknown>);
      if (ticket.status === 'SUDAH DIGUNAKAN') {
        return {
          found: true,
          status: 'SUDAH DIGUNAKAN',
          ticket,
          message: `Tiket ini telah digunakan pada ${ticket.usedAt ? new Date(ticket.usedAt).toLocaleString('id-ID') : 'waktu sebelumnya'}.`,
        };
      }

      if (ticket.status === 'TIDAK VALID') {
        return {
          found: true,
          status: 'TIDAK VALID',
          ticket,
          message: 'Tiket ini telah DITOLAK / KEDALUWARSA oleh petugas loket dan tidak dapat digunakan lagi.',
        };
      }

      return {
        found: true,
        status: 'VALID',
        ticket,
        message: 'Tiket terverifikasi VALID dan siap digunakan untuk masuk.',
      };
    }
  } catch (err: unknown) {
    console.warn('[orderService] inspectTicket Supabase catch:', err);
  }

  // Fallback: periksa tiket lokal di storage
  const storedTicket = getStoredTicketByCode(cleanCode);
  if (storedTicket) {
    if (storedTicket.status === 'SUDAH DIGUNAKAN') {
      return {
        found: true,
        status: 'SUDAH DIGUNAKAN',
        ticket: storedTicket,
        message: `Tiket ini telah digunakan pada ${storedTicket.usedAt ? new Date(storedTicket.usedAt).toLocaleString('id-ID') : 'waktu sebelumnya'}.`,
      };
    }

    if (storedTicket.status === 'TIDAK VALID') {
      return {
        found: true,
        status: 'TIDAK VALID',
        ticket: storedTicket,
        message: 'Tiket ini telah DITOLAK / KEDALUWARSA oleh petugas loket dan tidak dapat digunakan lagi.',
      };
    }

    return {
      found: true,
      status: 'VALID',
      ticket: storedTicket,
      message: 'Tiket terverifikasi VALID dan siap digunakan untuk masuk.',
    };
  }

  return {
    found: false,
    status: 'TIDAK VALID',
    message: `Kode tiket "${cleanCode}" tidak terdaftar di sistem WisaTix. Mohon periksa kembali kode tiket pengunjung.`,
  };
}

/**
 * 6. CHECK-IN / VALIDASI TIKET OLEH PETUGAS/ADMIN (public.tickets & public.validation_logs)
 */
export async function checkInTicketInSupabase(
  code: string,
  staffName: string = 'Petugas Loket'
): Promise<{
  success: boolean;
  ticket?: Ticket;
  message: string;
}> {
  const cleanCode = code.trim().toUpperCase();
  const ticket = await getTicketByCodeFromSupabase(cleanCode);

  if (!ticket) {
    return {
      success: false,
      message: 'Gagal check-in: Kode tiket tidak ditemukan di sistem database Supabase.',
    };
  }

  if (ticket.status === 'SUDAH DIGUNAKAN') {
    return {
      success: false,
      ticket,
      message: 'Gagal check-in: Tiket ini sudah pernah digunakan sebelumnya.',
    };
  }

  if (ticket.status !== 'VALID') {
    return {
      success: false,
      ticket,
      message: `Gagal check-in: Status tiket tidak valid untuk check-in (${ticket.status}).`,
    };
  }

  const now = new Date().toISOString();
  const { data: { user: staffUser } } = await supabase.auth.getUser();

  let updatedTicket: Ticket = {
    ...ticket,
    status: 'SUDAH DIGUNAKAN',
    usedAt: now,
    validatedBy: staffName,
  };

  try {
    const updatePayload: { status: string; used_at: string; validated_by?: string } = {
      status: 'SUDAH DIGUNAKAN',
      used_at: now,
    };
    if (staffUser?.id) {
      updatePayload.validated_by = staffUser.id;
    }

    // Update atomik di Supabase
    const { data: updatedRow, error: updateErr } = await supabase
      .from('tickets')
      .update(updatePayload)
      .eq('ticket_code', cleanCode)
      .eq('status', 'VALID')
      .select(`
        *,
        destinations (*)
      `)
      .maybeSingle();

    if (!updateErr && updatedRow) {
      updatedTicket = mapRowToTicket(updatedRow as Record<string, unknown>);
    } else if (updateErr) {
      console.warn('[orderService] Supabase ticket update notice:', updateErr.message);
    }

    // Insert audit log jika memungkinkan
    if (staffUser?.id && updatedRow) {
      const rowObj = updatedRow as Record<string, unknown>;
      await supabase.from('validation_logs').insert({
        ticket_id: rowObj.id,
        ticket_code: cleanCode,
        staff_id: staffUser.id,
        staff_name: staffName,
        action: 'CHECK_IN',
        result_status: 'SUDAH DIGUNAKAN',
        notes: 'Tiket berhasil divalidasi dan dicatat oleh staf loket.',
      });
    }
  } catch (err: unknown) {
    console.warn('[orderService] Exception saat update Supabase ticket:', err);
  }

  // Simpan ke storage lokal agar simulasi prototipe selalu konsisten
  updateStoredTicket(updatedTicket);

  const historyItem: ValidationHistoryItem = {
    ticketCode: updatedTicket.ticketCode,
    destinationName: updatedTicket.destinationName,
    customerName: updatedTicket.customerName,
    ticketQuantity: updatedTicket.ticketQuantity,
    validatedAt: now,
    status: 'SUDAH DIGUNAKAN',
  };
  saveHistoryItemToStorage(historyItem);

  return {
    success: true,
    ticket: updatedTicket,
    message: 'Tiket berhasil divalidasi! Pengunjung dipersilakan masuk.',
  };
}
/**
 * 6b. TOLAK / HANGUSKAN TIKET OLEH PETUGAS/ADMIN (Update status ke 'TIDAK VALID' & Catat Log)
 */
export async function rejectTicketInSupabase(
  code: string,
  reason: string = 'Tiket lewat batas waktu / Ditolak petugas loket',
  staffName: string = 'Petugas Loket'
): Promise<{
  success: boolean;
  ticket?: Ticket;
  message: string;
}> {
  const cleanCode = code.trim().toUpperCase();
  const ticket = await getTicketByCodeFromSupabase(cleanCode);

  if (!ticket) {
    return {
      success: false,
      message: 'Gagal menolak tiket: Kode tiket tidak ditemukan di sistem database.',
    };
  }

  if (ticket.status === 'SUDAH DIGUNAKAN') {
    return {
      success: false,
      ticket,
      message: 'Gagal menolak: Tiket ini sudah pernah digunakan sebelumnya.',
    };
  }

  if (ticket.status === 'TIDAK VALID') {
    return {
      success: false,
      ticket,
      message: 'Tiket ini sudah berstatus TIDAK VALID / Ditolak sebelumnya.',
    };
  }

  const now = new Date().toISOString();
  const { data: { user: staffUser } } = await supabase.auth.getUser();

  let updatedTicket: Ticket = {
    ...ticket,
    status: 'TIDAK VALID',
    usedAt: now,
    validatedBy: `${staffName} (${reason})`,
  };

  try {
    const updatePayload: { status: string; used_at: string; validated_by?: string } = {
      status: 'TIDAK VALID',
      used_at: now,
    };
    if (staffUser?.id) {
      updatePayload.validated_by = staffUser.id;
    }

    // 1. Update status tiket di database Supabase
    const { data: updatedRow, error: updateErr } = await supabase
      .from('tickets')
      .update(updatePayload)
      .eq('ticket_code', cleanCode)
      .select(`
        *,
        destinations (*)
      `)
      .maybeSingle();

    if (!updateErr && updatedRow) {
      updatedTicket = mapRowToTicket(updatedRow);
      updatedTicket.status = 'TIDAK VALID';
    } else if (updateErr) {
      console.warn('[orderService] Supabase rejectTicket notice:', updateErr.message);
    }

    // 2. Catat log penolakan di tabel public.ticket_validations
    try {
      await supabase.from('ticket_validations').insert({
        ticket_code: cleanCode,
        staff_id: staffUser?.id || null,
        staff_name: staffName,
        action: 'REJECTED',
        result_status: 'TIDAK VALID',
        notes: reason,
      });
    } catch (eLog) {
      console.warn('[orderService] Log ticket_validations notice:', eLog);
    }
  } catch (err: unknown) {
    console.warn('[orderService] Exception rejectTicket:', err);
  }

  // 3. Update storage lokal & riwayat validasi
  updateStoredTicket(updatedTicket);

  const historyItem: ValidationHistoryItem = {
    ticketCode: updatedTicket.ticketCode,
    destinationName: updatedTicket.destinationName,
    customerName: updatedTicket.customerName,
    ticketQuantity: updatedTicket.ticketQuantity,
    validatedAt: now,
    status: 'TIDAK VALID',
  };
  saveHistoryItemToStorage(historyItem);

  return {
    success: true,
    ticket: updatedTicket,
    message: `Tiket ${cleanCode} berhasil DITOLAK / DIHANGUSKAN. Status tiket kini TIDAK VALID dan fitur Buka QR di beranda pengguna otomatis dicabut.`,
  };
}


/**
 * 7. MENGAMBIL DAFTAR TIKET TERBARU DARI DATABASE UNTUK QUICK CHIPS PETUGAS
 */
export async function getRecentTicketsFromSupabase(): Promise<Ticket[]> {
  const map = new Map<string, Ticket>();

  // 1. Ambil dari database Supabase
  try {
    const { data, error } = await supabase
      .from('tickets')
      .select(`
        *,
        destinations (*)
      `)
      .order('created_at', { ascending: false })
      .limit(50);

    if (!error && data && Array.isArray(data)) {
      data.forEach((d) => {
        const t = mapRowToTicket(d as Record<string, unknown>);
        if (t.ticketCode) {
          map.set(t.ticketCode, t);
        }
      });
    }
  } catch (err: unknown) {
    console.warn('[orderService] Supabase getRecentTickets notice:', err);
  }

  // 2. Gabungkan dengan tiket di penyimpanan lokal (simulasi prototipe)
  const stored = getStoredTickets();
  stored.forEach((t) => {
    if (t.ticketCode && !map.has(t.ticketCode)) {
      map.set(t.ticketCode, t);
    }
  });

  return Array.from(map.values()).sort((a, b) => {
    const timeA = new Date(a.createdAt).getTime() || 0;
    const timeB = new Date(b.createdAt).getTime() || 0;
    return timeB - timeA;
  });
}

/**
 * 8. MENGAMBIL RIWAYAT VALIDASI LOGS UNTUK PETUGAS/ADMIN
 */
export async function getValidationLogsFromSupabase(): Promise<ValidationHistoryItem[]> {
  try {
    const { data, error } = await supabase
      .from('validation_logs')
      .select(`
        *,
        tickets (
          *,
          destinations (*)
        )
      `)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!error && data && Array.isArray(data) && data.length > 0) {
      return data.map((row) => {
        const rowObj = row as Record<string, unknown>;
        const ticketsObj = (rowObj.tickets && typeof rowObj.tickets === 'object' ? rowObj.tickets : {}) as Record<string, unknown>;
        const destObj = (ticketsObj.destinations && typeof ticketsObj.destinations === 'object' ? ticketsObj.destinations : {}) as Record<string, unknown>;
        return {
          ticketCode: String(rowObj.ticket_code || ''),
          destinationName: String(destObj.name || 'Destinasi Wisata'),
          customerName: String(ticketsObj.customer_name || 'Pengunjung'),
          ticketQuantity: Number(ticketsObj.ticket_quantity) || 1,
          validatedAt: String(rowObj.created_at || new Date().toISOString()),
          status: (rowObj.result_status as TicketStatus) || 'SUDAH DIGUNAKAN',
        };
      });
    }
  } catch (err: unknown) {
    console.warn('[orderService] Supabase getValidationLogs error:', err);
  }

  return getStoredHistory();
}
