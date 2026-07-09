// routes/adminRoutes.js

const express = require("express");
const router = express.Router();

const adminController = require("../controller/admin.js");
const { verifyToken } = require("../middleware/adminAuth.js");

// 🔓 Public
router.post("/login", adminController.loginAdmin);

// 🔒 Protected
router.post("/create", adminController.createAdmin);
router.get("/", verifyToken, adminController.getAdmins);
router.put("/:id", verifyToken, adminController.updateAdmin);
router.delete("/:id", verifyToken, adminController.deleteAdmin);

module.exports = router;