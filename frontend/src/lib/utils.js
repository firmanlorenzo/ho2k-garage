/** Format angka menjadi Rupiah, contoh: 85000 → "Rp 85.000" */
export function formatRp(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(Number(amount) || 0)
}

/** Format tanggal ISO menjadi lokal Indonesia, contoh: "18 Jun 2026" */
export function formatDate(isoStr) {
  if (!isoStr) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric',
  }).format(new Date(isoStr))
}

/** Hitung persentase diskon */
export function discPct(price, discPrice) {
  if (!discPrice || Number(discPrice) >= Number(price)) return 0
  return Math.round(((Number(price) - Number(discPrice)) / Number(price)) * 100)
}

/** Warna & label badge status order */
export function orderStatusBadge(status) {
  const map = {
    pending:    { cls: 'badge-orange', label: 'Menunggu'   },
    confirmed:  { cls: 'badge-blue',   label: 'Dikonfirmasi'},
    processing: { cls: 'badge-blue',   label: 'Diproses'   },
    shipped:    { cls: 'badge-blue',   label: 'Dikirim'    },
    delivered:  { cls: 'badge-green',  label: 'Selesai'    },
    cancelled:  { cls: 'badge-red',    label: 'Dibatalkan' },
  }
  return map[status] || { cls: 'badge-gray', label: status }
}

/** Warna & label badge status booking */
export function bookingStatusBadge(status) {
  const map = {
    pending:     { cls: 'badge-orange', label: 'Menunggu'   },
    confirmed:   { cls: 'badge-blue',   label: 'Dikonfirmasi'},
    in_progress: { cls: 'badge-blue',   label: 'Dikerjakan' },
    completed:   { cls: 'badge-green',  label: 'Selesai'    },
    cancelled:   { cls: 'badge-red',    label: 'Dibatalkan' },
  }
  return map[status] || { cls: 'badge-gray', label: status }
}
