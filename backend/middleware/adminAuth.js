// middleware/authMiddleware.js

const jwt = require("jsonwebtoken");

exports.verifyToken = (req, res, next) => {
  try {
    const token = req.headers["authorization"];

    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token.split(" ")[1], process.env.JWT_SECRET);

    req.admin = decoded;

    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};