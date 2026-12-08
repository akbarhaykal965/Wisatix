/**
 * Format tanggal ke format bahasa Indonesia
 * Contoh: "2024-10-15" -> "Selasa, 15 Oktober 2024"
 */
export function formatTanggalIndonesia(dateString: string, includeDayName: boolean = true): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    const options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      ...(includeDayName ? { weekday: 'long' } : {}),
    };

    return new Intl.DateTimeFormat('id-ID', options).format(date);
  } catch {
    return dateString;
  }
}

/**
 * Format waktu ke WIB (Waktu Indonesia Barat)
 * Contoh: ISO string -> "14:30 WIB"
 */
export function formatWaktuIndonesia(dateString: string): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB';
  } catch {
    return dateString;
  }
}

/**
 * Format tanggal & jam lengkap
 */
export function formatTanggalWaktu(dateString: string): string {
  if (!dateString) return '-';
  return `${formatTanggalIndonesia(dateString, false)}, ${formatWaktuIndonesia(dateString)}`;
}

/**
 * Dapatkan tanggal besok dalam format YYYY-MM-DD (untuk min date picker)
 */
export function getTomorrowDateString(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

/**
 * Dapatkan tanggal hari ini dalam format YYYY-MM-DD
 */
export function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}
