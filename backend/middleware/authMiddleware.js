// Why jsonwebtoken? — To verify the JWT token sent by React
const jwt = require("jsonwebtoken");

// Why middleware? — Runs BEFORE the controller
// Like a security guard — checks token before letting request through
const authMiddleware = (req, res, next) => {
  try {
    // Why Authorization header? — Industry standard way to send tokens
    // React will send: Authorization: Bearer eyJhbGc...
    const authHeader = req.headers.authorization;

    // If no token sent at all
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    // Why split(' ')[1]? — Header is "Bearer TOKEN"
    // split gives ["Bearer", "TOKEN"] — we want index 1
    const token = authHeader.split(" ")[1];

    // Why verify()? — Checks if token is valid and not expired
    // If tampered with or expired → throws error → caught below
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Why attach to req? — Controller can now access user id
    // req.user.id tells us WHICH user is making the request
    req.user = decoded;

    // Why next()? — Passes request to the next function (controller)
    // Without next(), request just hangs forever!
    next();
  } catch (err) {
    // Why 401? — Token invalid or expired = unauthorized
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = authMiddleware;
