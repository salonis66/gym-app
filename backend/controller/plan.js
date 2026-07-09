// const db = require("../config/db");

// // CREATE PLAN
// exports.createPlan = async (req, res) => {
//   try {
//     let { name, price, description } = req.body;
//     const gym_id = req.user.id;

//     // Validation
//     if (!name || !price) {
//       return res.status(400).json({
//         message: "Name and price are required",
//       });
//     }

//     // Convert name to "X Month"
//     name = `${name} Month`;

//     const [result] = await db.query(
//       "INSERT INTO plan (name, gym_id, price, description) VALUES (?, ?, ?, ?)",
//       [name, gym_id, price, description || null]
//     );

//     res.status(201).json({
//       message: "Plan created successfully",
//       planId: result.insertId,
//     });

//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };


// // GET ALL PLANS (of same gym)
// exports.getPlans = async (req, res) => {
//   try {
//     const gym_id = req.user.id;

//     const [plans] = await db.query(
//       "SELECT id, name, price, description, gym_id FROM plan WHERE gym_id = ?",
//       [gym_id]
//     );

//     res.json(plans);

//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };


// // DELETE PLAN
// exports.deletePlan = async (req, res) => {
//   try {
//     const planId = req.params.id;
//     const gym_id = req.user.id;

//     const [result] = await db.query(
//       "DELETE FROM plan WHERE id = ? AND gym_id = ?",
//       [planId, gym_id]
//     );

//     if (result.affectedRows === 0) {
//       return res.status(404).json({
//         message: "Plan not found or unauthorized"
//       });
//     }

//     res.json({ message: "Plan deleted successfully" });

//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };


// //update plan 
// exports.updatePlan = async (req, res) => {
//   try {
//     const planId = req.params.id;
//     const gym_id = req.user.id;

//     const { name, price, description } = req.body;

//     // Check if plan exists and belongs to this gym
//     const [existing] = await db.query(
//       "SELECT * FROM plan WHERE id = ? AND gym_id = ?",
//       [planId, gym_id]
//     );

//     if (existing.length === 0) {
//       return res.status(404).json({ message: "Plan not found" });
//     }

//     // Update plan
//     await db.query(
//       "UPDATE plan SET name = ?, price = ?, description = ? WHERE id = ? AND gym_id = ?",
//       [name, price, description, planId, gym_id]
//     );

//     res.json({ message: "Plan updated successfully" });

//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };



const db = require("../config/db");

// CREATE PLAN
exports.createPlan = async (req, res) => {
  try {
    const { name, price, duration } = req.body;
    const gym_id = req.user.id;

    // Validation
    if (!name || !price || !duration) {
      return res.status(400).json({
        message: "Name, price and duration are required",
      });
    }

    const [result] = await db.query(
      "INSERT INTO plan (name, gym_id, price, duration) VALUES (?, ?, ?, ?)",
      [name, gym_id, price, duration]
    );

    res.status(201).json({
      message: "Plan created successfully",
      planId: result.insertId,
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// GET ALL PLANS (of same gym)
exports.getPlans = async (req, res) => {
  try {
    const gym_id = req.user.id;

    const [plans] = await db.query(
      "SELECT id, name, price, duration, gym_id FROM plan WHERE gym_id = ?",
      [gym_id]
    );

    res.json(plans);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// DELETE PLAN
exports.deletePlan = async (req, res) => {
  try {
    const planId = req.params.id;
    const gym_id = req.user.id;

    const [result] = await db.query(
      "DELETE FROM plan WHERE id = ? AND gym_id = ?",
      [planId, gym_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Plan not found or unauthorized"
      });
    }

    res.json({ message: "Plan deleted successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// UPDATE PLAN
exports.updatePlan = async (req, res) => {
  try {
    const planId = req.params.id;
    const gym_id = req.user.id;

    const { name, price, duration } = req.body;

    // Check if plan exists and belongs to this gym
    const [existing] = await db.query(
      "SELECT * FROM plan WHERE id = ? AND gym_id = ?",
      [planId, gym_id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: "Plan not found" });
    }

    // Update plan
    await db.query(
      "UPDATE plan SET name = ?, price = ?, duration = ? WHERE id = ? AND gym_id = ?",
      [name, price, duration, planId, gym_id]
    );

    res.json({ message: "Plan updated successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};