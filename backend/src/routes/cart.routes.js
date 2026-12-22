"use strict";

const Joi = require("joi");
const { query } = require("../config/db");
const { ok, fail } = require("../utils/helpers");

/** Pastikan user punya cart, kalau belum ada buat baru. Return cart_id. */
async function ensureCart(userId) {
  const existing = await query("SELECT id FROM carts WHERE user_id = $1", [userId]);
  if (existing.rowCount > 0) return existing.rows[0].id;
  const created = await query(
    "INSERT INTO carts (user_id) VALUES ($1) RETURNING id",
    [userId]
  );
  return created.rows[0].id;
}

const routes = [
  // ── GET cart milik sendiri ────────────────────────────────────────
  {
    method: "GET",
    path: "/api/cart",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const cartId = await ensureCart(userId);

      const items = await query(
        `SELECT ci.id, ci.product_id, ci.quantity, ci.price,
                p.name, p.image_url, p.stock, p.disc_price, p.price AS current_price
         FROM cart_items ci
         JOIN products p ON p.id = ci.product_id
         WHERE ci.cart_id = $1
         ORDER BY ci.created_at DESC`,
        [cartId]
      );

      const subtotal = items.rows.reduce((sum, it) => sum + Number(it.price) * it.quantity, 0);

      return h.response(ok({ cart_id: cartId, items: items.rows, subtotal })).code(200);
    },
  },

  // ── ADD item ke cart ──────────────────────────────────────────────
  {
    method: "POST",
    path: "/api/cart/items",
    options: {
      auth: "jwt",
      validate: {
        payload: Joi.object({
          product_id: Joi.string().uuid().required(),
          quantity: Joi.number().integer().min(1).default(1),
        }),
      },
    },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const { product_id, quantity } = request.payload;

      const product = await query(
        "SELECT id, price, disc_price, stock FROM products WHERE id = $1 AND is_active = true",
        [product_id]
      );
      if (product.rowCount === 0) return h.response(fail("Produk tidak ditemukan")).code(404);
      if (product.rows[0].stock < quantity) {
        return h.response(fail("Stok tidak cukup")).code(400);
      }

      const cartId = await ensureCart(userId);
      const effectivePrice = product.rows[0].disc_price || product.rows[0].price;

      // Jika item sudah ada di cart, tambahkan quantity-nya
      const result = await query(
        `INSERT INTO cart_items (cart_id, product_id, quantity, price)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (cart_id, product_id)
         DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity
         RETURNING *`,
        [cartId, product_id, quantity, effectivePrice]
      );

      return h.response(ok(result.rows[0], "Produk ditambahkan ke keranjang")).code(201);
    },
  },

  // ── UPDATE quantity item ──────────────────────────────────────────
  {
    method: "PUT",
    path: "/api/cart/items/{itemId}",
    options: {
      auth: "jwt",
      validate: {
        payload: Joi.object({
          quantity: Joi.number().integer().min(1).required(),
        }),
      },
    },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const { itemId } = request.params;
      const { quantity } = request.payload;

      // Pastikan item milik cart user ini (security check)
      const result = await query(
        `UPDATE cart_items ci SET quantity = $1
         FROM carts c
         WHERE ci.id = $2 AND ci.cart_id = c.id AND c.user_id = $3
         RETURNING ci.*`,
        [quantity, itemId, userId]
      );
      if (result.rowCount === 0) return h.response(fail("Item tidak ditemukan")).code(404);
      return h.response(ok(result.rows[0], "Jumlah diperbarui")).code(200);
    },
  },

  // ── DELETE satu item dari cart ─────────────────────────────────────
  {
    method: "DELETE",
    path: "/api/cart/items/{itemId}",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const { itemId } = request.params;
      await query(
        `DELETE FROM cart_items ci
         USING carts c
         WHERE ci.id = $1 AND ci.cart_id = c.id AND c.user_id = $2`,
        [itemId, userId]
      );
      return h.response(ok(null, "Item dihapus dari keranjang")).code(200);
    },
  },

  // ── CLEAR semua item di cart ────────────────────────────────────
  {
    method: "DELETE",
    path: "/api/cart",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const cartId = await ensureCart(userId);
      await query("DELETE FROM cart_items WHERE cart_id = $1", [cartId]);
      return h.response(ok(null, "Keranjang dikosongkan")).code(200);
    },
  },
];

module.exports = routes;
module.exports.ensureCart = ensureCart;
