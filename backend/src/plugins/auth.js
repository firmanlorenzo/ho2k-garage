"use strict";

const Jwt   = require("@hapi/jwt");
require("dotenv").config();

const authPlugin = {
  name: "app-auth",
  version: "1.0.0",
  register: async (server) => {
    await server.register(Jwt);

    server.auth.strategy("jwt", "jwt", {
      keys: process.env.JWT_SECRET,
      verify: {
        aud: false,
        iss: false,
        sub: false,
        nbf: true,
        exp: true,
        maxAgeSec: 60 * 60 * 24 * 30,
        timeSkewSec: 15,
      },
      validate: (artifacts) => {
        const { id, email, role, name } = artifacts.decoded.payload;
        return {
          isValid: true,
          credentials: { id, email, role, name, scope: [role] },
        };
      },
    });

    server.auth.default("jwt");
  },
};

module.exports = authPlugin;
