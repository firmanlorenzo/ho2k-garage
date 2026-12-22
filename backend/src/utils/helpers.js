"use strict";

/** Format response sukses yang konsisten */
function ok(data, message = "OK") {
  return { success: true, message, data };
}

/** Format response error yang konsisten */
function fail(message = "Terjadi kesalahan") {
  return { success: false, message };
}

/** Generate nomor order unik, contoh: HO2K-20260618-A1B2C3 */
function generateOrderNumber() {
  const date = new Date();
  const ymd = date.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `HO2K-${ymd}-${rand}`;
}

/** Hitung diskon dalam persen dari harga normal vs harga diskon */
function discountPercent(price, discPrice) {
  if (!discPrice || discPrice >= price) return 0;
  return Math.round(((price - discPrice) / price) * 100);
}

module.exports = { ok, fail, generateOrderNumber, discountPercent };
