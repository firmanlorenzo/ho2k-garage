"use strict";

const { query } = require("../config/db");
const { ok, fail } = require("../utils/helpers");

module.exports = [
  // ── LIST notifikasi milik sendiri ─────────────────────────────────
  {
    method: "GET",
    path: "/api/notifications",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const result = await query(
        "SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50",
        [userId]
      );
      const unreadCount = result.rows.filter((n) => !n.is_read).length;
      return h.response(ok({ items: result.rows, unread_count: unreadCount })).code(200);
    },
  },

  // ── MARK satu notifikasi sebagai sudah dibaca ────────────────────
  {
    method: "PUT",
    path: "/api/notifications/{id}/read",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      const { id } = request.params;
      await query(
        "UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2",
        [id, userId]
      );
      return h.response(ok(null, "Notifikasi dibaca")).code(200);
    },
  },

  // ── MARK semua notifikasi sebagai sudah dibaca ────────────────────
  {
    method: "PUT",
    path: "/api/notifications/read-all",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id: userId } = request.auth.credentials;
      await query("UPDATE notifications SET is_read = true WHERE user_id = $1", [userId]);
      return h.response(ok(null, "Semua notifikasi dibaca")).code(200);
    },
  },
];
