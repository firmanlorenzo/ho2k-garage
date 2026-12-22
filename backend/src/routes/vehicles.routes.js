"use strict";

const Joi = require("joi");
const { query } = require("../config/db");
const { ok, fail } = require("../utils/helpers");

module.exports = [
  // ── LIST kendaraan milik sendiri ──────────────────────────────────
  {
    method: "GET",
    path: "/api/vehicles",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const result = await query(
        "SELECT * FROM vehicles WHERE user_id = $1 ORDER BY created_at DESC",
        [userId]
      );
      return h.response(ok(result.rows)).code(200);
    },
  },

  // ── ADD kendaraan baru ──────────────────────────────────────────────
  {
    method: "POST",
    path: "/api/vehicles",
    options: {
      auth: "jwt",
      validate: {
        payload: Joi.object({
          brand: Joi.string().min(2).max(60).required(),
          model: Joi.string().min(1).max(60).required(),
          plate_number: Joi.string().min(3).max(20).required(),
          type: Joi.string().valid("motor", "mobil").default("motor"),
        }),
      },
    },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const { brand, model, plate_number, type } = request.payload;
      const result = await query(
        `INSERT INTO vehicles (user_id, brand, model, plate_number, type)
         VALUES ($1,$2,$3,$4,$5) RETURNING *`,
        [userId, brand, model, plate_number, type]
      );
      return h.response(ok(result.rows[0], "Kendaraan ditambahkan")).code(201);
    },
  },

  // ── DELETE kendaraan ────────────────────────────────────────────────
  {
    method: "DELETE",
    path: "/api/vehicles/{id}",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const { id } = request.params;
      await query("DELETE FROM vehicles WHERE id = $1 AND user_id = $2", [id, userId]);
      return h.response(ok(null, "Kendaraan dihapus")).code(200);
    },
  },
];
