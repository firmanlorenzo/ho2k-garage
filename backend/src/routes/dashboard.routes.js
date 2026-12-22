"use strict";

const { query } = require("../config/db");
const { ok } = require("../utils/helpers");

module.exports = [
  // ── STATISTIK dashboard admin ─────────────────────────────────────
  {
    method: "GET",
    path: "/api/dashboard/stats",
    options: { auth: { strategy: "jwt", scope: ["admin"] } },
    handler: async (request, h) => {
      const revenueRes = await query(
        `SELECT COALESCE(SUM(total), 0) AS revenue
         FROM orders WHERE payment_status = 'paid'
           AND created_at >= date_trunc('month', now())`
      );
      const orderCountRes = await query("SELECT COUNT(*) FROM orders");
      const bookingCountRes = await query("SELECT COUNT(*) FROM bookings");
      const lowStockRes = await query(
        "SELECT COUNT(*) FROM products WHERE stock <= 10 AND is_active = true"
      );
      const pendingOrdersRes = await query(
        "SELECT COUNT(*) FROM orders WHERE status = 'pending'"
      );
      const pendingBookingsRes = await query(
        "SELECT COUNT(*) FROM bookings WHERE status = 'pending'"
      );

      // Grafik penjualan 7 hari terakhir
      const salesChartRes = await query(
        `SELECT to_char(d::date, 'YYYY-MM-DD') AS date,
                COALESCE(SUM(o.total), 0) AS total
         FROM generate_series(
                date_trunc('day', now()) - interval '6 days',
                date_trunc('day', now()),
                interval '1 day'
              ) d
         LEFT JOIN orders o ON date_trunc('day', o.created_at) = d
         GROUP BY d
         ORDER BY d`
      );

      // 5 pesanan terbaru
      const recentOrdersRes = await query(
        `SELECT o.id, o.order_number, o.status, o.total, o.created_at, u.name AS customer_name
         FROM orders o JOIN users u ON u.id = o.user_id
         ORDER BY o.created_at DESC LIMIT 5`
      );

      // 5 booking terbaru
      const recentBookingsRes = await query(
        `SELECT b.id, b.status, b.booking_date, b.booking_time, u.name AS customer_name, s.name AS service_name
         FROM bookings b
         JOIN users u ON u.id = b.user_id
         JOIN services s ON s.id = b.service_id
         ORDER BY b.created_at DESC LIMIT 5`
      );

      return h
        .response(
          ok({
            revenue_this_month: Number(revenueRes.rows[0].revenue),
            total_orders: Number(orderCountRes.rows[0].count),
            total_bookings: Number(bookingCountRes.rows[0].count),
            low_stock_count: Number(lowStockRes.rows[0].count),
            pending_orders: Number(pendingOrdersRes.rows[0].count),
            pending_bookings: Number(pendingBookingsRes.rows[0].count),
            sales_chart: salesChartRes.rows,
            recent_orders: recentOrdersRes.rows,
            recent_bookings: recentBookingsRes.rows,
          })
        )
        .code(200);
    },
  },
];
