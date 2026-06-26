const express = require("express");
const router = express.Router();

// Why import authMiddleware? — All application routes are protected
// User must be logged in to access their applications
const authMiddleware = require("../middleware/authMiddleware");

const {
  getApplications,
  addApplication,
  updateApplication,
  deleteApplication,
} = require("../controllers/applicationController");

// Why authMiddleware before every route? — Security
// If no valid token → middleware blocks request, controller never runs

// GET /api/applications → fetch all applications for logged in user
router.get("/", authMiddleware, getApplications);

// POST /api/applications → add new application
router.post("/", authMiddleware, addApplication);

// PUT /api/applications/:id → update status
// Why :id? — Dynamic parameter, tells us WHICH application to update
router.put("/:id", authMiddleware, updateApplication);

// DELETE /api/applications/:id → delete application
router.delete("/:id", authMiddleware, deleteApplication);

module.exports = router;
