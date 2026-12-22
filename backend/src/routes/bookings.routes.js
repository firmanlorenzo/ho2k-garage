"use strict";

const Joi = require("joi");
const { query } = require("../config/db");
const { ok, fail } = require("../utils/helpers");

module.exports = [
  // ── CREATE booking servis (customer) ──────────────────────────────
  {
    method: "POST",
    path: "/api/bookings",
    options: {
      auth: "jwt",
      validate: {
        payload: Joi.object({
          service_id: Joi.string().uuid().required(),
          vehicle_id: Joi.string().uuid().allow(null),
          booking_date: Joi.date().iso().required(),
          booking_time: Joi.string()
            .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
            .required(),
          notes: Joi.string().allow("", null),
        }),
      },
    },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const { service_id, vehicle_id, booking_date, booking_time, notes } = request.payload;

      const service = await query("SELECT id FROM services WHERE id = $1 AND is_active = true", [service_id]);
      if (service.rowCount === 0) return h.response(fail("Layanan tidak ditemukan")).code(404);

      const result = await query(
        `INSERT INTO bookings (user_id, service_id, vehicle_id, booking_date, booking_time, notes)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
        [userId, service_id, vehicle_id || null, booking_date, booking_time, notes || null]
      );

      await query(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES ($1, 'Booking Berhasil Dibuat', 'Booking servis Anda sedang menunggu konfirmasi admin.', 'booking')`,
        [userId]
      );

      return h.response(ok(result.rows[0], "Booking berhasil dibuat")).code(201);
    },
  },

  // ── LIST booking milik sendiri ─────────────────────────────────────
  {
    method: "GET",
    path: "/api/bookings/my",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const result = await query(
        `SELECT b.*, s.name AS service_name, s.price AS service_price,
                v.brand AS vehicle_brand, v.model AS vehicle_model, v.plate_number,
                m.name AS mechanic_name
         FROM bookings b
         JOIN services s ON s.id = b.service_id
         LEFT JOIN vehicles v ON v.id = b.vehicle_id
         LEFT JOIN users m ON m.id = b.mechanic_id
         WHERE b.user_id = $1
         ORDER BY b.booking_date DESC, b.booking_time DESC`,
        [userId]
      );
      return h.response(ok(result.rows)).code(200);
    },
  },

  // ── LIST semua booking (admin & mekanik) ───────────────────────────
  {
    method: "GET",
    path: "/api/bookings",
    options: {
      auth: { strategy: "jwt", scope: ["admin", "mekanik"] },
      validate: {
        query: Joi.object({
          status: Joi.string()
            .valid("pending", "confirmed", "in_progress", "completed", "cancelled", "")
            .allow(""),
          date: Joi.date().iso().allow(""),
        }),
      },
    },
    handler: async (request, h) => {
      const { status, date } = request.query;
      const conditions = [];
      const params = [];
      let idx = 1;

      if (status) {
        conditions.push(`b.status = $${idx}`);
        params.push(status);
        idx++;
      }
      if (date) {
        conditions.push(`b.booking_date = $${idx}`);
        params.push(date);
        idx++;
      }
      const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const result = await query(
        `SELECT b.*, s.name AS service_name, u.name AS customer_name, u.phone AS customer_phone,
                v.brand AS vehicle_brand, v.model AS vehicle_model, v.plate_number,
                m.name AS mechanic_name
         FROM bookings b
         JOIN services s ON s.id = b.service_id
         JOIN users u ON u.id = b.user_id
         LEFT JOIN vehicles v ON v.id = b.vehicle_id
         LEFT JOIN users m ON m.id = b.mechanic_id
         ${whereClause}
         ORDER BY b.booking_date ASC, b.booking_time ASC`,
        params
      );
      return h.response(ok(result.rows)).code(200);
    },
  },

  // ── UPDATE status & assign mekanik (admin/mekanik) ──────────────────
  {
    method: "PUT",
    path: "/api/bookings/{id}/status",
    options: {
      auth: { strategy: "jwt", scope: ["admin", "mekanik"] },
      validate: {
        payload: Joi.object({
          status: Joi.string()
            .valid("pending", "confirmed", "in_progress", "completed", "cancelled")
            .required(),
          mechanic_id: Joi.string().uuid().allow(null),
        }),
      },
    },
    handler: async (request, h) => {
      const { id } = request.params;
      const { status, mechanic_id } = request.payload;

      const result = await query(
        `UPDATE bookings SET status = $1, mechanic_id = COALESCE($2, mechanic_id)
         WHERE id = $3 RETURNING *`,
        [status, mechanic_id, id]
      );
      if (result.rowCount === 0) return h.response(fail("Booking tidak ditemukan")).code(404);

      const booking = result.rows[0];
      await query(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES ($1, 'Status Booking Diperbarui', $2, 'booking')`,
        [booking.user_id, `Booking servis Anda kini: ${status}.`]
      );

      return h.response(ok(booking, "Status booking diperbarui")).code(200);
    },
  },

  // ── LIST mekanik (untuk dropdown assign, admin only) ────────────────
  {
    method: "GET",
    path: "/api/bookings/mechanics",
    options: { auth: { strategy: "jwt", scope: ["admin"] } },
    handler: async (request, h) => {
      const result = await query(
        "SELECT id, name, phone FROM users WHERE role = 'mekanik' AND is_active = true ORDER BY name"
      );
      return h.response(ok(result.rows)).code(200);
    },
  },
];
