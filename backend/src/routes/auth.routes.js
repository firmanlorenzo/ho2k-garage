"use strict";

const Joi    = require("joi");
const bcrypt = require("bcryptjs");
const Jwt    = require("@hapi/jwt");
const { query } = require("../config/db");
const { ok, fail } = require("../utils/helpers");

function signToken(user) {
  return Jwt.token.generate(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    { key: process.env.JWT_SECRET, algorithm: "HS256" },
    { ttlSec: 60 * 60 * 24 * 7 }
  );
}

module.exports = [
  // REGISTER
  {
    method: "POST",
    path: "/api/auth/register",
    options: {
      auth: false,
      validate: {
        payload: Joi.object({
          name:     Joi.string().min(2).max(120).required(),
          email:    Joi.string().email().required(),
          password: Joi.string().min(6).max(100).required(),
          phone:    Joi.string().max(20).allow("", null),
        }),
        failAction: (request, h, err) => { throw err; },
      },
    },
    handler: async (request, h) => {
      const { name, email, password, phone } = request.payload;
      const existing = await query("SELECT id FROM users WHERE email=$1", [email]);
      if (existing.rowCount > 0)
        return h.response(fail("Email sudah terdaftar")).code(409);
      const hash = await bcrypt.hash(password, 10);
      const res = await query(
        `INSERT INTO users (name,email,password,phone,role)
         VALUES ($1,$2,$3,$4,'customer')
         RETURNING id,name,email,role,phone,created_at`,
        [name, email, hash, phone || null]
      );
      const user = res.rows[0];
      await query("INSERT INTO carts (user_id) VALUES ($1) ON CONFLICT DO NOTHING", [user.id]);
      return h.response(ok({ user, token: signToken(user) }, "Registrasi berhasil")).code(201);
    },
  },

  // LOGIN
  {
    method: "POST",
    path: "/api/auth/login",
    options: {
      auth: false,
      validate: {
        payload: Joi.object({
          email:    Joi.string().email().required(),
          password: Joi.string().required(),
        }),
        failAction: (request, h, err) => { throw err; },
      },
    },
    handler: async (request, h) => {
      const { email, password } = request.payload;
      const res = await query(
        "SELECT id,name,email,password,role,phone,is_active FROM users WHERE email=$1",
        [email]
      );
      if (res.rowCount === 0)
        return h.response(fail("Email atau password salah")).code(401);
      const user = res.rows[0];
      if (!user.is_active)
        return h.response(fail("Akun telah dinonaktifkan")).code(403);
      const match = await bcrypt.compare(password, user.password);
      if (!match)
        return h.response(fail("Email atau password salah")).code(401);
      delete user.password;
      return h.response(ok({ user, token: signToken(user) }, "Login berhasil")).code(200);
    },
  },

  // ME
  {
    method: "GET",
    path: "/api/auth/me",
    options: { auth: "jwt" },
    handler: async (request, h) => {
      const { id } = request.auth.credentials;
      const res = await query(
        "SELECT id,name,email,role,phone,created_at FROM users WHERE id=$1", [id]
      );
      if (res.rowCount === 0) return h.response(fail("User tidak ditemukan")).code(404);
      return h.response(ok(res.rows[0])).code(200);
    },
  },

  // UPDATE PROFILE
  {
    method: "PUT",
    path: "/api/auth/me",
    options: {
      auth: "jwt",
      validate: {
        payload: Joi.object({
          name:  Joi.string().min(2).max(120),
          phone: Joi.string().max(20).allow("", null),
        }),
      },
    },
    handler: async (request, h) => {
      const { id } = request.auth.credentials;
      const { name, phone } = request.payload;
      const res = await query(
        `UPDATE users SET
           name  = COALESCE($1, name),
           phone = COALESCE($2, phone)
         WHERE id=$3 RETURNING id,name,email,role,phone`,
        [name, phone, id]
      );
      return h.response(ok(res.rows[0], "Profil diperbarui")).code(200);
    },
  },
];
