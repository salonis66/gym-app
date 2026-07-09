// controllers/requestsController.js

const db = require("../config/db");


// ✅ CREATE REQUEST (Gym user)
exports.createRequest = async (req, res) => {
  try {
    const gymId = req.user.id; // from gym auth middleware
    const { request_type, request } = req.body;

    await db.query(
      "INSERT INTO requests (gym_id, request_type, request) VALUES (?, ?, ?)",
      [gymId, request_type, JSON.stringify(request)]
    );

    res.status(201).json({
      success: true,
      message: "Request created successfully",
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};




// ✅ GET ALL REQUESTS (Admin only)
exports.getAllRequests = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.*, g.name AS gym_name
      FROM requests r
      JOIN gym g ON r.gym_id = g.id
      ORDER BY r.id DESC
    `);

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


//get latest request 

exports.getLatestRequest = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.*, g.name AS gym_name
      FROM requests r
      JOIN gym g ON r.gym_id = g.id
      ORDER BY r.created_at DESC
      LIMIT 1
    `);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No requests found"
      });
    }

    const data = rows[0];

    res.json({
      success: true,
      data: data
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};




const axios = require("axios");
exports.updateGymData = async (req, res) => {
  try {
    const apiData = req.body.data;
    const newData = req.body.newData;

    const gymName = apiData.gym_name;
    const requestType = apiData.request_type;
    const requestId = apiData.id; // 👈 IMPORTANT (request id)

    const owner = "rightshiftsolutions";
    const repo = "mysite";
    const token = process.env.GITHUB_TOKEN;

    let filePath = "";

    if (requestType === "offer") {
      filePath = `${gymName}/offer.json`;
    } else if (requestType === "add_product") {
      filePath = `${gymName}/shop.json`;
    } else {
      return res.status(400).json({ message: "Invalid request type" });
    }

    // 1. Get file
    const fileRes = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`,
      {
        headers: {
          Authorization: `token ${token}`,
          Accept: "application/vnd.github+json"
        }
      }
    );

    const sha = fileRes.data.sha;

    const existingContent = Buffer.from(
      fileRes.data.content,
      "base64"
    ).toString("utf-8");

    let jsonData = JSON.parse(existingContent);

    // 2. Update logic
    if (requestType === "offer") {
      jsonData = newData;
    }

    if (requestType === "add_product") {
      if (!jsonData.products) {
        jsonData.products = [];
      }

      const newId =
        jsonData.products.length > 0
          ? jsonData.products[jsonData.products.length - 1].id + 1
          : 1;

      const product = {
        id: newId,
        ...newData
      };

      jsonData.products.push(product);
    }

    const updatedContent = Buffer.from(
      JSON.stringify(jsonData, null, 2)
    ).toString("base64");

    // 3. Push to GitHub
    await axios.put(
      `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`,
      {
        message: `Update ${requestType} for ${gymName}`,
        content: updatedContent,
        sha: sha
      },
      {
        headers: {
          Authorization: `token ${token}`,
          Accept: "application/vnd.github+json"
        }
      }
    );

    // 🔥 4. DELETE REQUEST AFTER SUCCESS
    await db.query("DELETE FROM requests WHERE id = ?", [requestId]);

    // 5. Response
    res.json({
      success: true,
      message: `${requestType} updated & request deleted successfully 🚀`
    });

  } catch (error) {
    console.error("ERROR 👉", error.response?.data || error.message);

    res.status(500).json({
      success: false,
      message: error.response?.data || error.message
    });
  }
};


// ✅ DELETE REQUEST (Admin only)
exports.deleteRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM requests WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    res.json({
      success: true,
      message: "Request deleted successfully",
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};