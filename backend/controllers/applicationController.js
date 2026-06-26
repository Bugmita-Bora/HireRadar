// Why import pool? — To run SQL queries on our MySQL database
const pool = require("../config/db");

// ─────────────────────────────────────────
// GET ALL APPLICATIONS
// ─────────────────────────────────────────
exports.getApplications = async (req, res) => {
  try {
    // Why req.user.id? — Comes from authMiddleware
    // Only fetch applications belonging to logged in user
    // Why ORDER BY created_at DESC? — Show newest applications first
    const [rows] = await pool.query(
      "SELECT * FROM applications WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id],
    );

    res.status(200).json(rows);
  } catch (err) {
    console.error("Get applications error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

// ─────────────────────────────────────────
// ADD NEW APPLICATION
// ─────────────────────────────────────────
exports.addApplication = async (req, res) => {
  try {
    const { company, role, platform, date_applied, hr_email } = req.body;

    // Validation
    if (!company || !role || !platform || !date_applied) {
      return res
        .status(400)
        .json({ message: "Please fill all required fields" });
    }

    // Why req.user.id for user_id? — Links application to logged in user
    // Why 'Pending' default? — Every new application starts as pending
    await pool.query(
      'INSERT INTO applications (user_id, company, role, platform, date_applied, hr_email, status, replied) VALUES (?, ?, ?, ?, ?, ?, "Pending", false)',
      [req.user.id, company, role, platform, date_applied, hr_email || null],
    );

    res.status(201).json({ message: "Application added successfully!" });
  } catch (err) {
    console.error("Add application error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

// ─────────────────────────────────────────
// UPDATE APPLICATION STATUS
// ─────────────────────────────────────────
exports.updateApplication = async (req, res) => {
  try {
    // Why req.params.id? — Gets the :id from URL /api/applications/5
    const { id } = req.params;
    const { status } = req.body;

    // Why check valid status? — Prevent invalid values being saved
    const validStatuses = ["Pending", "Approved", "Rejected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    // Why check user_id = req.user.id? — Security!
    // User A shouldn't be able to update User B's applications
    // Even if they know the application id
    const [result] = await pool.query(
      "UPDATE applications SET status = ? WHERE id = ? AND user_id = ?",
      [status, id, req.user.id],
    );

    // Why affectedRows === 0? — Either application doesn't exist
    // or it belongs to a different user
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.status(200).json({ message: "Status updated successfully!" });
  } catch (err) {
    console.error("Update application error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

// ─────────────────────────────────────────
// DELETE APPLICATION
// ─────────────────────────────────────────
exports.deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    // Why AND user_id = req.user.id? — Same security reason as update
    // Users can only delete their OWN applications
    const [result] = await pool.query(
      "DELETE FROM applications WHERE id = ? AND user_id = ?",
      [id, req.user.id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.status(200).json({ message: "Application deleted successfully!" });
  } catch (err) {
    console.error("Delete application error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};
