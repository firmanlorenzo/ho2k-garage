"use strict";

const Joi = require("joi");
const { query } = require("../config/db");
const { ok, fail } = require("../utils/helpers");

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

module.exports = [
  // ── LIST semua kategori (publik) ─────────────────────────────────
  {
    method: "GET",
    path: "/api/categories",
    options: { auth: false },
    handler: async (request, h) => {
      const result = await query(
        "SELECT * FROM categories WHERE is_active = true ORDER BY name ASC"
      );
      return h.response(ok(result.rows)).code(200);
    },
  },

  // ── CREATE kategori (admin only) ─────────────────────────────────
  {
    method: "POST",
    path: "/api/categories",
    options: {
      auth: { strategy: "jwt", scope: ["admin"] },
      validate: {
        payload: Joi.object({
          name: Joi.string().min(2).max(80).required(),
        }),
      },
    },
    handler: async (request, h) => {
      const { name } = request.payload;
      const slug = slugify(name);
      const result = await query(
        "INSERT INTO categories (name, slug) VALUES ($1, $2) RETURNING *",
        [name, slug]
      );
      return h.response(ok(result.rows[0], "Kategori dibuat")).code(201);
    },
  },

  // ── UPDATE kategori (admin only) ─────────────────────────────────
  {
    method: "PUT",
    path: "/api/categories/{id}",
    options: {
      auth: { strategy: "jwt", scope: ["admin"] },
      validate: {
        payload: Joi.object({
          name: Joi.string().min(2).max(80),
          is_active: Joi.boolean(),
        }),
      },
    },
    handler: async (request, h) => {
      const { id } = request.params;
      const { name, is_active } = request.payload;
      const slug = name ? slugify(name) : null;
      const result = await query(
        `UPDATE categories SET
           name = COALESCE($1, name),
           slug = COALESCE($2, slug),
           is_active = COALESCE($3, is_active)
         WHERE id = $4 RETURNING *`,
        [name, slug, is_active, id]
      );
      if (result.rowCount === 0) return h.response(fail("Kategori tidak ditemukan")).code(404);
      return h.response(ok(result.rows[0], "Kategori diperbarui")).code(200);
    },
  },

  // ── DELETE kategori (admin only) ─────────────────────────────────
  {
    method: "DELETE",
    path: "/api/categories/{id}",
    options: { auth: { strategy: "jwt", scope: ["admin"] } },
    handler: async (request, h) => {
      const { id } = request.params;
      await query("DELETE FROM categories WHERE id = $1", [id]);
      return h.response(ok(null, "Kategori dihapus")).code(200);
    },
  },
];
