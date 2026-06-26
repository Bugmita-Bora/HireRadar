// Why express.Router()? — Creates a mini-app that handles routes
// Instead of defining all routes in server.js, we split by feature
// auth routes here, application routes in another file — clean and organized
const express = require("express");
const router = express.Router();

// Why import controller? — Router just maps URLs to functions
// Actual logic stays in controller — separation of concerns
const { register, login } = require("../controllers/authController");

// Why POST for register and login?
// POST = sending data to server (name, email, password)
// GET = fetching data from server (no sensitive data in URL)
// Never use GET for login — password would show in URL!

// POST /api/auth/register → calls register function in authController
router.post("/register", register);

// POST /api/auth/login → calls login function in authController
router.post("/login", login);

module.exports = router;
