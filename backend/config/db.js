// Why mysql2/promise? — Gives us the promise-based version of mysql2
// So we can use async/await instead of callbacks
const mysql = require("mysql2/promise");

// Why dotenv? — We never hardcode passwords in code
// If you push to GitHub with password hardcoded, anyone can see it!
require("dotenv").config();

// Why createPool instead of createConnection?
// createConnection = one connection at a time
// createPool = multiple connections ready — better for multiple users hitting API simultaneously
const pool = mysql.createPool({
  host: process.env.DB_HOST, // Where MySQL is running (localhost)
  user: process.env.DB_USER, // MySQL username (root)
  password: process.env.DB_PASSWORD, // Your MySQL root password
  database: process.env.DB_NAME, // Which database to use (hireradar)
  waitForConnections: true, // Wait if all connections are busy
  connectionLimit: 10, // Max 10 connections at once
});

module.exports = pool;
