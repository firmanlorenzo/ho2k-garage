"use strict";

require("dotenv").config();
const Hapi = require("@hapi/hapi");
const authPlugin = require("./plugins/auth");

// Semua kumpulan route
const authRoutes = require("./routes/auth.routes");
const categoriesRoutes = require("./routes/categories.routes");
const productsRoutes = require("./routes/products.routes");
const cartRoutes = require("./routes/cart.routes");
const ordersRoutes = require("./routes/orders.routes");
const servicesRoutes = require("./routes/services.routes");
const bookingsRoutes = require("./routes/bookings.routes");
const vehiclesRoutes = require("./routes/vehicles.routes");
const reviewsRoutes = require("./routes/reviews.routes");
const notificationsRoutes = require("./routes/notifications.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const uploadRoutes = require("./uploadRoutes");
const settingsRoutes = require("./settingsRoutes");


async function init() {
  const server = Hapi.server({
    port: process.env.PORT || 5000,
    host: process.env.HOST || "localhost",
    routes: {
      cors: {
        origin: [process.env.CORS_ORIGIN || "http://localhost:5173"],
        credentials: true,
      },
      validate: {
        failAction: async (request, h, err) => {
          throw err;
        },
      },
    },
  });

  await server.register(authPlugin);

  // Health check — buka tanpa auth, untuk memastikan server hidup
  server.route({
    method: "GET",
    path: "/api/health",
    options: { auth: false },
    handler: () => ({ success: true, message: "HO2K Garage API is running", time: new Date().toISOString() }),
  });

  server.route([
    ...authRoutes,
    ...categoriesRoutes,
    ...productsRoutes,
    ...cartRoutes,
    ...ordersRoutes,
    ...servicesRoutes,
    ...bookingsRoutes,
    ...vehiclesRoutes,
    ...reviewsRoutes,
    ...notificationsRoutes,
    ...dashboardRoutes,
    ...uploadRoutes,
        ...settingsRoutes,

  ]);

  // Tangani error secara konsisten (Joi validation, dll)
  server.ext("onPreResponse", (request, h) => {
    const response = request.response;
    if (response.isBoom) {
      const statusCode = response.output.statusCode;
      const message =
        response.data && response.data.details
          ? response.data.details.map((d) => d.message).join(", ")
          : response.message;
      return h.response({ success: false, message }).code(statusCode);
    }
    return h.continue;
  });

  await server.start();
  console.log(`\n🚀 HO2K Garage API berjalan di: ${server.info.uri}`);
  console.log(`   Health check: ${server.info.uri}/api/health\n`);
}

process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err);
  process.exit(1);
});

init();
