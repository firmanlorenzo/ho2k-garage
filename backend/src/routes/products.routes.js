"use strict";

const Joi = require("joi");
const { query } = require("../config/db");
const { ok, fail } = require("../utils/helpers");

module.exports = [
  // ── LIST produk (publik) — support: search, category, sort, pagination ──
  {
    method: "GET",
    path: "/api/products",
    options: {
      auth: false,
      validate: {
        query: Joi.object({
          search: Joi.string().allow(""),
          category: Joi.string().allow(""),
          sort: Joi.string().valid("terlaris", "terbaru", "harga_asc", "harga_desc", "rating").default("terlaris"),
          page: Joi.number().integer().min(1).default(1),
          limit: Joi.number().integer().min(1).max(100).default(12),
        }),
      },
    },
    handler: async (request, h) => {
      const { search, category, sort, page, limit } = request.query;
      const offset = (page - 1) * limit;

      const conditions = ["p.is_active = true"];
      const params = [];
      let idx = 1;

      if (search) {
        conditions.push(`p.name ILIKE $${idx}`);
        params.push(`%${search}%`);
        idx++;
      }
      if (category) {
        conditions.push(`c.slug = $${idx}`);
        params.push(category);
        idx++;
      }

      const sortMap = {
        terlaris: "p.sold_count DESC",
        terbaru: "p.created_at DESC",
        harga_asc: "COALESCE(p.disc_price, p.price) ASC",
        harga_desc: "COALESCE(p.disc_price, p.price) DESC",
        rating: "p.rating DESC",
      };
      const orderBy = sortMap[sort] || sortMap.terlaris;
      const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const countResult = await query(
        `SELECT COUNT(*) FROM products p LEFT JOIN categories c ON c.id = p.category_id ${whereClause}`,
        params
      );
      const total = parseInt(countResult.rows[0].count, 10);

      params.push(limit, offset);
      const listResult = await query(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
         FROM products p
         LEFT JOIN categories c ON c.id = p.category_id
         ${whereClause}
         ORDER BY ${orderBy}
         LIMIT $${idx} OFFSET $${idx + 1}`,
        params
      );

      return h
        .response(
          ok({
            items: listResult.rows,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
          })
        )
        .code(200);
    },
  },

  // ── GET satu produk by id (publik) ───────────────────────────────
  {
    method: "GET",
    path: "/api/products/{id}",
    options: { auth: false },
    handler: async (request, h) => {
      const { id } = request.params;
      const result = await query(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
         FROM products p LEFT JOIN categories c ON c.id = p.category_id
         WHERE p.id = $1`,
        [id]
      );
      if (result.rowCount === 0) return h.response(fail("Produk tidak ditemukan")).code(404);

      const reviews = await query(
        `SELECT r.*, u.name AS user_name
         FROM reviews r JOIN users u ON u.id = r.user_id
         WHERE r.product_id = $1 ORDER BY r.created_at DESC LIMIT 20`,
        [id]
      );

      return h.response(ok({ ...result.rows[0], reviews: reviews.rows })).code(200);
    },
  },

  // ── CREATE produk (admin only) ───────────────────────────────────
  {
    method: "POST",
    path: "/api/products",
    options: {
      auth: { strategy: "jwt", scope: ["admin"] },
      validate: {
        payload: Joi.object({
          category_id: Joi.string().uuid().allow(null),
          name: Joi.string().min(2).max(200).required(),
          description: Joi.string().allow("", null),
          price: Joi.number().min(0).required(),
          disc_price: Joi.number().min(0).allow(null),
          stock: Joi.number().integer().min(0).default(0),
          brand: Joi.string().max(80).allow("", null),
          image_url: Joi.string().uri().allow("", null),
        }),
      },
    },
    handler: async (request, h) => {
      const { category_id, name, description, price, disc_price, stock, brand, image_url } =
        request.payload;
      const result = await query(
        `INSERT INTO products (category_id, name, description, price, disc_price, stock, brand, image_url)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [category_id || null, name, description || null, price, disc_price || null, stock, brand || null, image_url || null]
      );
      return h.response(ok(result.rows[0], "Produk dibuat")).code(201);
    },
  },

  // ── UPDATE produk (admin only) ────────────────────────────────────
  {
    method: "PUT",
    path: "/api/products/{id}",
    options: {
      auth: { strategy: "jwt", scope: ["admin"] },
      validate: {
        payload: Joi.object({
          category_id: Joi.string().uuid().allow(null),
          name: Joi.string().min(2).max(200),
          description: Joi.string().allow("", null),
          price: Joi.number().min(0),
          disc_price: Joi.number().min(0).allow(null),
          stock: Joi.number().integer().min(0),
          brand: Joi.string().max(80).allow("", null),
          image_url: Joi.string().uri().allow("", null),
          is_active: Joi.boolean(),
        }),
      },
    },
    handler: async (request, h) => {
      const { id } = request.params;
      const f = request.payload;
      const result = await query(
        `UPDATE products SET
           category_id = COALESCE($1, category_id),
           name = COALESCE($2, name),
           description = COALESCE($3, description),
           price = COALESCE($4, price),
           disc_price = $5,
           stock = COALESCE($6, stock),
           brand = COALESCE($7, brand),
           image_url = COALESCE($8, image_url),
           is_active = COALESCE($9, is_active)
         WHERE id = $10 RETURNING *`,
        [
          f.category_id, f.name, f.description, f.price,
          f.disc_price !== undefined ? f.disc_price : null,
          f.stock, f.brand, f.image_url, f.is_active, id,
        ]
      );
      if (result.rowCount === 0) return h.response(fail("Produk tidak ditemukan")).code(404);
      return h.response(ok(result.rows[0], "Produk diperbarui")).code(200);
    },
  },

  // ── DELETE produk (admin only) ────────────────────────────────────
  {
    method: "DELETE",
    path: "/api/products/{id}",
    options: { auth: { strategy: "jwt", scope: ["admin"] } },
    handler: async (request, h) => {
      const { id } = request.params;
      await query("DELETE FROM products WHERE id = $1", [id]);
      return h.response(ok(null, "Produk dihapus")).code(200);
    },
  },
];
