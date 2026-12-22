"use strict";

const Joi = require("joi");
const { query } = require("../config/db");
const { ok, fail } = require("../utils/helpers");

module.exports = [
  // ── ADD review produk (customer, harus sudah pernah order) ─────────
  {
    method: "POST",
    path: "/api/reviews/products",
    options: {
      auth: "jwt",
      validate: {
        payload: Joi.object({
          product_id: Joi.string().uuid().required(),
          order_id: Joi.string().uuid().allow(null),
          rating: Joi.number().integer().min(1).max(5).required(),
          comment: Joi.string().allow("", null),
        }),
      },
    },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const { product_id, order_id, rating, comment } = request.payload;

      try {
        const result = await query(
          `INSERT INTO reviews (user_id, product_id, order_id, rating, comment)
           VALUES ($1,$2,$3,$4,$5) RETURNING *`,
          [userId, product_id, order_id || null, rating, comment || null]
        );
        return h.response(ok(result.rows[0], "Ulasan ditambahkan")).code(201);
      } catch (err) {
        if (err.code === "23505") {
          return h.response(fail("Anda sudah memberi ulasan untuk produk ini")).code(409);
        }
        throw err;
      }
    },
  },

  // ── ADD review servis (customer, harus sudah booking) ───────────────
  {
    method: "POST",
    path: "/api/reviews/services",
    options: {
      auth: "jwt",
      validate: {
        payload: Joi.object({
          service_id: Joi.string().uuid().required(),
          booking_id: Joi.string().uuid().allow(null),
          rating: Joi.number().integer().min(1).max(5).required(),
          comment: Joi.string().allow("", null),
        }),
      },
    },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const { service_id, booking_id, rating, comment } = request.payload;

      try {
        const result = await query(
          `INSERT INTO svc_reviews (user_id, service_id, booking_id, rating, comment)
           VALUES ($1,$2,$3,$4,$5) RETURNING *`,
          [userId, service_id, booking_id || null, rating, comment || null]
        );
        return h.response(ok(result.rows[0], "Ulasan ditambahkan")).code(201);
      } catch (err) {
        if (err.code === "23505") {
          return h.response(fail("Anda sudah memberi ulasan untuk servis ini")).code(409);
        }
        throw err;
      }
    },
  },
];
