"use strict";

const Joi = require("joi");
const { query } = require("../config/db");
const { ok, fail } = require("../utils/helpers");

module.exports = [
  // ── LIST layanan servis (publik) ─────────────────────────────────
  {
    method: "GET",
    path: "/api/services",
    options: {
      auth: false,
      validate: {
        query: Joi.object({
          category: Joi.string().allow(""),
        }),
      },
    },
    handler: async (request, h) => {
      const { category } = request.query;
      const whereClause = category ? "WHERE category = $1 AND is_active = true" : "WHERE is_active = true";
      const params = category ? [category] : [];
      const result = await query(
        `SELECT * FROM services ${whereClause} ORDER BY name ASC`,
        params
      );
      return h.response(ok(result.rows)).code(200);
    },
  },

  // ── GET satu layanan ──────────────────────────────────────────────
  {
    method: "GET",
    path: "/api/services/{id}",
    options: { auth: false },
    handler: async (request, h) => {
      const { id } = request.params;
      const result = await query("SELECT * FROM services WHERE id = $1", [id]);
      if (result.rowCount === 0) return h.response(fail("Layanan tidak ditemukan")).code(404);

      const reviews = await query(
        `SELECT sr.*, u.name AS user_name
         FROM svc_reviews sr JOIN users u ON u.id = sr.user_id
         WHERE sr.service_id = $1 ORDER BY sr.created_at DESC LIMIT 20`,
        [id]
      );
      return h.response(ok({ ...result.rows[0], reviews: reviews.rows })).code(200);
    },
  },

  // ── CREATE layanan (admin) ─────────────────────────────────────────
  {
    method: "POST",
    path: "/api/services",
    options: {
      auth: { strategy: "jwt", scope: ["admin"] },
      validate: {
        payload: Joi.object({
          name: Joi.string().min(2).max(150).required(),
          description: Joi.string().allow("", null),
          price: Joi.number().min(0).required(),
          duration_minutes: Joi.number().integer().min(5).default(30),
          category: Joi.string().max(50).allow("", null),
          image_url: Joi.string().allow("", null),
          is_active: Joi.boolean(),
        }),
      },
    },
    handler: async (request, h) => {
      const { name, description, price, duration_minutes, category, image_url } = request.payload;
      const result = await query(
        `INSERT INTO services (name, description, price, duration_minutes, category, image_url)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
        [name, description || null, price, duration_minutes, category || null, image_url || null]
      );
      return h.response(ok(result.rows[0], "Layanan dibuat")).code(201);
    },
  },

  // ── UPDATE layanan (admin) ─────────────────────────────────────────
  {
    method: "PUT",
    path: "/api/services/{id}",
    options: {
      auth: { strategy: "jwt", scope: ["admin"] },
      validate: {
        payload: Joi.object({
          name: Joi.string().min(2).max(150),
          description: Joi.string().allow("", null),
          price: Joi.number().min(0),
          duration_minutes: Joi.number().integer().min(5),
          category: Joi.string().max(50).allow("", null),
          image_url: Joi.string().allow("", null),
          is_active: Joi.boolean(),
        }),
      },
    },
    handler: async (request, h) => {
      const { id } = request.params;
      const f = request.payload;
      const result = await query(
        `UPDATE services SET
           name = COALESCE($1, name),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           duration_minutes = COALESCE($4, duration_minutes),
           category = COALESCE($5, category),
           image_url = COALESCE($6, image_url),
           is_active = COALESCE($7, is_active)
         WHERE id = $8 RETURNING *`,
        [f.name, f.description, f.price, f.duration_minutes, f.category, f.image_url, f.is_active, id]
      );
      if (result.rowCount === 0) return h.response(fail("Layanan tidak ditemukan")).code(404);
      return h.response(ok(result.rows[0], "Layanan diperbarui")).code(200);
    },
  },

  // ── DELETE layanan (admin) ─────────────────────────────────────────
  {
    method: "DELETE",
    path: "/api/services/{id}",
    options: { auth: { strategy: "jwt", scope: ["admin"] } },
    handler: async (request, h) => {
      const { id } = request.params;
      await query("DELETE FROM services WHERE id = $1", [id]);
      return h.response(ok(null, "Layanan dihapus")).code(200);
    },
  },
];
