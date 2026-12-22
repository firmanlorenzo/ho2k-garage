"use strict";

const Joi = require("joi");
const { pool, query } = require("../config/db");
const { ok, fail, generateOrderNumber } = require("../utils/helpers");

module.exports = [
  // ── CHECKOUT — buat order dari isi cart ──────────────────────────
  {
    method: "POST",
    path: "/api/orders/checkout",
    options: {
      auth: "jwt",
      validate: {
        payload: Joi.object({
          shipping_address: Joi.string().min(5).required(),
          coupon_code: Joi.string().allow("", null),
        }),
      },
    },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const { shipping_address, coupon_code } = request.payload;

      const client = await pool.connect();
      try {
        await client.query("BEGIN");

        // Ambil cart + items, lock supaya tidak race-condition dengan checkout lain
        const cartRes = await client.query("SELECT id FROM carts WHERE user_id = $1", [userId]);
        if (cartRes.rowCount === 0) throw { code: 400, message: "Keranjang tidak ditemukan" };
        const cartId = cartRes.rows[0].id;

        const itemsRes = await client.query(
          `SELECT ci.id, ci.product_id, ci.quantity, ci.price, p.name, p.stock
           FROM cart_items ci JOIN products p ON p.id = ci.product_id
           WHERE ci.cart_id = $1 FOR UPDATE`,
          [cartId]
        );
        if (itemsRes.rowCount === 0) throw { code: 400, message: "Keranjang kosong" };

        // Validasi stok semua item dulu
        for (const item of itemsRes.rows) {
          if (item.stock < item.quantity) {
            throw { code: 400, message: `Stok ${item.name} tidak cukup (sisa ${item.stock})` };
          }
        }

        const subtotal = itemsRes.rows.reduce((sum, it) => sum + Number(it.price) * it.quantity, 0);

        // Hitung diskon kupon jika ada
        let discount = 0;
        if (coupon_code) {
          const couponRes = await client.query(
            `SELECT * FROM coupons WHERE code = $1 AND is_active = true
               AND (valid_until IS NULL OR valid_until > now())
               AND used_count < usage_limit`,
            [coupon_code]
          );
          if (couponRes.rowCount === 0) {
            throw { code: 400, message: "Kupon tidak valid atau sudah habis" };
          }
          const coupon = couponRes.rows[0];
          if (subtotal < Number(coupon.min_purchase)) {
            throw { code: 400, message: `Minimal belanja Rp${Number(coupon.min_purchase).toLocaleString("id-ID")} untuk kupon ini` };
          }
          discount = coupon.type === "percent"
            ? Math.round((subtotal * Number(coupon.value)) / 100)
            : Number(coupon.value);
          discount = Math.min(discount, subtotal);

          await client.query("UPDATE coupons SET used_count = used_count + 1 WHERE code = $1", [coupon_code]);
        }

        const total = subtotal - discount;
        const orderNumber = generateOrderNumber();

        const orderRes = await client.query(
          `INSERT INTO orders (user_id, order_number, shipping_address, subtotal, discount, total, coupon_code)
           VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
          [userId, orderNumber, shipping_address, subtotal, discount, total, coupon_code || null]
        );
        const order = orderRes.rows[0];

        // Pindahkan item cart -> order_items, kurangi stok produk
        for (const item of itemsRes.rows) {
          await client.query(
            `INSERT INTO order_items (order_id, product_id, product_name, quantity, price)
             VALUES ($1,$2,$3,$4,$5)`,
            [order.id, item.product_id, item.name, item.quantity, item.price]
          );
          await client.query(
            "UPDATE products SET stock = stock - $1, sold_count = sold_count + $1 WHERE id = $2",
            [item.quantity, item.product_id]
          );
        }

        // Kosongkan cart
        await client.query("DELETE FROM cart_items WHERE cart_id = $1", [cartId]);

        // Buat notifikasi
        await client.query(
          `INSERT INTO notifications (user_id, title, message, type)
           VALUES ($1, $2, $3, 'order')`,
          [userId, "Pesanan Berhasil Dibuat", `Pesanan ${orderNumber} sedang diproses.`]
        );

        await client.query("COMMIT");
        return h.response(ok(order, "Checkout berhasil")).code(201);
      } catch (err) {
        await client.query("ROLLBACK");
        const code = err.code && typeof err.code === "number" ? err.code : 500;
        const message = err.message || "Checkout gagal";
        return h.response(fail(message)).code(code);
      } finally {
        client.release();
      }
    },
  },

  // ── LIST pesanan milik sendiri ────────────────────────────────────
  {
    method: "GET",
    path: "/api/orders/my",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const orders = await query(
        "SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC",
        [userId]
      );
      return h.response(ok(orders.rows)).code(200);
    },
  },

  // ── GET detail satu pesanan (pemilik atau admin) ──────────────────
  {
    method: "GET",
    path: "/api/orders/{id}",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id } = request.params;
      const { id: userId, role } = request.auth.credentials;

      const orderRes = await query("SELECT * FROM orders WHERE id = $1", [id]);
      if (orderRes.rowCount === 0) return h.response(fail("Pesanan tidak ditemukan")).code(404);

      const order = orderRes.rows[0];
      if (order.user_id !== userId && role !== "admin") {
        return h.response(fail("Akses ditolak")).code(403);
      }

      const items = await query("SELECT * FROM order_items WHERE order_id = $1", [id]);
      return h.response(ok({ ...order, items: items.rows })).code(200);
    },
  },

  // ── LIST semua pesanan (admin) ─────────────────────────────────────
  {
    method: "GET",
    path: "/api/orders",
    options: {
      auth: { strategy: "jwt", scope: ["admin"] },
      validate: {
        query: Joi.object({
          status: Joi.string().valid(
            "pending", "confirmed", "processing", "shipped", "delivered", "cancelled", ""
          ).allow(""),
        }),
      },
    },
    handler: async (request, h) => {
      const { status } = request.query;
      const whereClause = status ? "WHERE o.status = $1" : "";
      const params = status ? [status] : [];

      const result = await query(
        `SELECT o.*, u.name AS customer_name, u.email AS customer_email
         FROM orders o JOIN users u ON u.id = o.user_id
         ${whereClause}
         ORDER BY o.created_at DESC`,
        params
      );
      return h.response(ok(result.rows)).code(200);
    },
  },

  // ── UPDATE status pesanan (admin) ──────────────────────────────────
  {
    method: "PUT",
    path: "/api/orders/{id}/status",
    options: {
      auth: { strategy: "jwt", scope: ["admin"] },
      validate: {
        payload: Joi.object({
          status: Joi.string()
            .valid("pending", "confirmed", "processing", "shipped", "delivered", "cancelled")
            .required(),
        }),
      },
    },
    handler: async (request, h) => {
      const { id } = request.params;
      const { status } = request.payload;

      const result = await query(
        "UPDATE orders SET status = $1 WHERE id = $2 RETURNING *",
        [status, id]
      );
      if (result.rowCount === 0) return h.response(fail("Pesanan tidak ditemukan")).code(404);

      const order = result.rows[0];
      await query(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES ($1, $2, $3, 'order')`,
        [order.user_id, "Status Pesanan Diperbarui", `Pesanan ${order.order_number} kini: ${status}.`]
      );

      return h.response(ok(order, "Status pesanan diperbarui")).code(200);
    },
  },
];
