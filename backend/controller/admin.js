// controllers/adminController.js

const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");


// 🔐 Generate JWT
const generateToken = (admin) => {
  return jwt.sign(
    { id: admin.id, role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};



// ✅ LOGIN ADMIN (UPDATED)
exports.loginAdmin = async (req, res) => {
  try {
    const { phone, password } = req.body;

    const [rows] = await db.query(
      "SELECT * FROM admin WHERE phone = ?",
      [phone]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Admin not found",
      });
    }

    const admin = rows[0];

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = generateToken(admin);

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        phone: admin.phone,
        role: admin.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};



// ✅ CREATE ADMIN (UPDATED WITH TOKEN 🔥)
exports.createAdmin = async (req, res) => {
  try {
    const { name, phone, password, role } = req.body;

    // Check if admin already exists
    const [existing] = await db.query(
      "SELECT id FROM admin WHERE phone = ?",
      [phone]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Admin already exists with this phone",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert admin
    const [result] = await db.query(
      "INSERT INTO admin (name, phone, password, role) VALUES (?, ?, ?, ?)",
      [name, phone, hashedPassword, role]
    );

    // Fetch created admin
    const [rows] = await db.query(
      "SELECT id, name, phone, role FROM admin WHERE id = ?",
      [result.insertId]
    );

    const newAdmin = rows[0];

    // 🔥 Generate token for new admin
    const token = generateToken(newAdmin);

    res.status(201).json({
      success: true,
      message: "Admin created successfully",
      token, // ✅ now included
      admin: newAdmin,
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ GET ALL ADMINS
exports.getAdmins = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, name, phone, role FROM admin");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ UPDATE ADMIN
exports.updateAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, role } = req.body;

    await db.query(
      "UPDATE admin SET name=?, phone=?, role=? WHERE id=?",
      [name, phone, role, id]
    );

    res.json({ success: true, message: "Admin updated" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ DELETE ADMIN
exports.deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM admin WHERE id=?", [id]);

    res.json({ success: true, message: "Admin deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};