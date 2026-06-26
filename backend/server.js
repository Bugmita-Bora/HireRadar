// Why express? — Framework that makes building APIs easy
// Without it we'd have to use Node's raw http module which is very verbose
const express = require("express");

// Why cors? — By default browsers block requests from different origins
// Our React runs on port 5173, backend on 5000 — cors allows this cross-origin communication
const cors = require("cors");

// Why dotenv? — Loads our .env file variables into process.env
// Must be called before anything else that uses process.env
const dotenv = require("dotenv");
dotenv.config();

// Why import pool here? — Tests database connection when server starts
// If DB is down, we know immediately instead of finding out during a request
const pool = require("./config/db");

const app = express();

// MIDDLEWARE SETUP
// Why express.json()? — Parses incoming JSON request bodies
// Without this, req.body would be undefined when React sends JSON data
app.use(express.json());

// Why cors()? — Allows our React frontend (port 5173) to call our backend (port 5000)
// Without this, browser blocks the request with CORS error
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5175"], // Only allow requests from our React app
    credentials: true, // Allow cookies and auth headers
  }),
);

// TEST ROUTE — just to verify server is running
// Why this route? — Quick health check, open localhost:5000 in browser to confirm
app.get("/", (req, res) => {
  res.json({ message: "HireRadar backend is running!" });
});

// ROUTES
// Why import routes here? — server.js is the entry point, all routes registered here
// Why separate route files? — Keeps server.js clean, each feature has its own file

// Auth routes — login, register
const authRoutes = require("./routes/authRoutes");
// Why '/api/auth' prefix? — Organizes all auth endpoints under same path
// register → POST /api/auth/register
// login    → POST /api/auth/login
app.use("/api/auth", authRoutes);

// Application routes — CRUD for applications
const applicationRoutes = require("./routes/applicationRoutes");
// Why '/api/applications' prefix? — All application endpoints grouped together
// GET    /api/applications     → fetch all
// POST   /api/applications     → add new
// PUT    /api/applications/:id → update status
// DELETE /api/applications/:id → delete
app.use("/api/applications", applicationRoutes);

// TEST DATABASE CONNECTION
// Why async IIFE? — We want to test DB connection when server starts
// IIFE = Immediately Invoked Function Expression — runs right away
(async () => {
  try {
    // Why getConnection()? — Borrows one connection from pool to test it
    const connection = await pool.getConnection();
    console.log(" MySQL connected successfully!");
    // Why release()? — Returns connection back to pool for others to use
    connection.release();
  } catch (err) {
    console.error(" MySQL connection failed:", err.message);
  }
})();

// START SERVER
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
