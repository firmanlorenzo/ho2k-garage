"use strict";

const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadRoutes = [
  {
    method: "POST",
    path: "/api/upload",
    options: {
      auth: false,
      payload: {
        output: "stream",
        parse: true,
        multipart: true,
        maxBytes: 10 * 1024 * 1024,
      },
    },
    handler: async (request, h) => {
      try {
        const { file } = request.payload;
        if (!file) {
          return h.response({ success: false, message: "File gambar wajib dipilih" }).code(400);
        }

        const result = await new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            { folder: "ho2k-garage" },
            (error, uploadResult) => {
              if (error) return reject(error);
              resolve(uploadResult);
            }
          );
          file.pipe(uploadStream);
        });

        return h.response({
          success: true,
          data: {
            url: result.secure_url,
          },
        }).code(200);
      } catch (err) {
        console.error("Upload error:", err);
        return h.response({ success: false, message: "Gagal mengunggah gambar" }).code(500);
      }
    },
  },
];

module.exports = uploadRoutes;
