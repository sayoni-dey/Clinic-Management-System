import "dotenv/config";
import express from "express";
import prisma from "./db.js";
import authRoutes from "./src/routes/authentication.js";

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from your .env file");
}

const allowedOrigins = new Set([
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001",
  ...(process.env.CORS_ORIGIN || "").split(",").map((o) => o.trim()).filter(Boolean),
]);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  }
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Clinic Management API is running!" });
});

app.use("/api/auth", authRoutes);

async function startServer() {
  try {
    await prisma.$connect();

    console.log("Database Connected Successfully!");

    const server = app.listen(PORT, () => {
      console.log(`Clinic Management API running on port ${PORT}`);
    });

    async function shutdown() {
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    }

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Database Connection Failed!");
    console.error(error.message);

    await prisma.$disconnect().catch(() => {});
    process.exit(1);
  }
}

startServer();
