"use strict";

const { query } = require("./config/db");

const settingsRoutes = [
  {
    method: "GET",
    path: "/api/settings",
    options: { auth: false },
    handler: async (request, h) => {
      const res = await query("SELECT * FROM site_settings WHERE id = 1");
      return h.response({ success: true, data: res.rows[0] || {} }).code(200);
    },
  },
  {
    method: "PUT",
    path: "/api/settings",
    options: {
      auth: { strategy: "jwt", scope: ["admin"] },
    },
    handler: async (request, h) => {
      const {
        hero_title,
        hero_subtitle,
        hero_image_url,
        promo_title,
        promo_subtitle,
        promo_image_url,
        logo_url,
        footer_desc,
        contact_address,
        contact_phone,
        contact_email,
        hero_rating,
      } = request.payload;

      const res = await query(
        `UPDATE site_settings
         SET hero_title = $1, hero_subtitle = $2, hero_image_url = $3,
             promo_title = $4, promo_subtitle = $5, promo_image_url = $6,
             logo_url = $7, footer_desc = $8, contact_address = $9,
             contact_phone = $10, contact_email = $11, hero_rating = $12
         WHERE id = 1 RETURNING *`,
        [
          hero_title,
          hero_subtitle,
          hero_image_url,
          promo_title,
          promo_subtitle,
          promo_image_url,
          logo_url,
          footer_desc,
          contact_address,
          contact_phone,
          contact_email,
          hero_rating,
        ]
      );
      return h.response({ success: true, data: res.rows[0] }).code(200);
    },
  },
];

module.exports = settingsRoutes;
