// Why bcryptjs? — Never store plain text passwords in database
// If DB gets hacked, attacker sees hashed passwords, not real ones
const bcrypt = require("bcryptjs");

// Why jsonwebtoken? — Creates JWT tokens after successful login
const jwt = require("jsonwebtoken");

// Why import pool? — To run SQL queries on our MySQL database
const pool = require("../config/db");

// ─────────────────────────────────────────
// REGISTER
// ─────────────────────────────────────────
// Why async? — DB operations take time, we need to wait for them
// Without async/await, code moves on before DB responds
exports.register = async (req, res) => {
  try {
    // Why destructure? — Cleaner than req.body.name, req.body.email etc.
    const { name, email, password } = req.body;

    // Basic validation — never trust data coming from frontend
    if (!name || !email || !password) {
      // Why 400? — HTTP status code for "bad request" (client sent wrong data)
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    // Check if email already exists
    // Why [rows]? — mysql2 returns [rows, fields], we only need rows
    const [rows] = await pool.query("SELECT id FROM users WHERE email = ?", [
      email,
    ]);

    // Why rows.length > 0? — If any row found, email already registered
    if (rows.length > 0) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Hash password
    // Why 12? — "salt rounds" — higher = more secure but slower
    // 12 is a good balance between security and performance
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert new user into database
    // Why ? placeholders? — Prevents SQL injection attacks
    // Never use template literals for SQL queries!
    await pool.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword],
    );

    // Why 201? — HTTP status code for "created successfully"
    res.status(201).json({ message: "Account created successfully!" });
  } catch (err) {
    // Why 500? — HTTP status code for "server error" (our fault, not client's)
    console.error("Register error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

// ─────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Find user by email
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);

    // Why rows[0]? — query returns array, we want first (and only) matching user
    const user = rows[0];

    if (!user) {
      // Why 401? — HTTP status for "unauthorized" (wrong credentials)
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Compare entered password with hashed password in DB
    // Why bcrypt.compare? — We can't "unhash" — bcrypt rehashes and compares
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Create JWT token
    // Why sign()? — Creates a token with user data + secret signature
    // payload = data we want to store in token (id, name, email)
    // process.env.JWT_SECRET = our secret key from .env
    // expiresIn: '7d' = token expires after 7 days, user must login again
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // Why send token to frontend? — React will store it and send with every request
    res.status(200).json({
      message: "Login successful!",
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};
