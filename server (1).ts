import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("rabbani_pro.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );
`);

// Seed Admin if not exists (Default: admin / Rappani@2026)
const adminExists = db.prepare("SELECT * FROM admin WHERE username = ?").get("admin") as any;
if (!adminExists) {
  const hashedPassword = bcrypt.hashSync("Rappani@2026", 10);
  db.prepare("INSERT INTO admin (username, password) VALUES (?, ?)").run("admin", hashedPassword);
} else {
  // If the password is still "admin123" (plain text), update it to hashed "Rappani@2026"
  if (adminExists.password === "admin123") {
    const hashedPassword = bcrypt.hashSync("Rappani@2026", 10);
    db.prepare("UPDATE admin SET password = ? WHERE username = ?").run(hashedPassword, "admin");
  }
}

// Seed initial products if empty
const count = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
if (count.count === 0) {
  const insert = db.prepare("INSERT INTO products (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)");
  insert.run("Premium Notebook Set", "Pack of 5 high-quality long-size notebooks.", 125.00, "Stationery", "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=800&q=80");
  insert.run("Parker Vector Pen", "Elegant writing instrument.", 150.00, "Stationery", "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&q=80");
  insert.run("Ergonomic School Bag", "Durable, water-resistant backpack.", 350.00, "Bags", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' })); // Allow large base64 images

  // Health check
  app.get("/health", (req, res) => {
    res.json({ status: "ok", env: process.env.NODE_ENV });
  });

  // --- Auth Routes ---
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM admin WHERE username = ?").get(username) as any;
    
    if (user && bcrypt.compareSync(password, user.password)) {
      res.json({ success: true, token: "secure-mock-jwt-token-" + Date.now() });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  // --- Product Routes ---
  app.get("/api/products", (req, res) => {
    const products = db.prepare("SELECT * FROM products ORDER BY created_at DESC").all();
    res.json(products);
  });

  app.post("/api/products", (req, res) => {
    const { name, description, price, category, image_url } = req.body;
    const info = db.prepare("INSERT INTO products (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)")
      .run(name, description, price, category, image_url);
    res.json({ id: info.lastInsertRowid, name, description, price, category, image_url });
  });

  app.put("/api/products/:id", (req, res) => {
    const { name, description, price, category, image_url } = req.body;
    db.prepare("UPDATE products SET name = ?, description = ?, price = ?, category = ?, image_url = ? WHERE id = ?")
      .run(name, description, price, category, image_url, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/products/:id", (req, res) => {
    db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    app.get("*", async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const html = await vite.transformIndexHtml(url, await (await import("fs/promises")).readFile(path.join(__dirname, "index.html"), "utf-8"));
        res.status(200).set({ "Content-Type": "text/html" }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist/index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
