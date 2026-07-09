const express = require("express");
const router = express.Router();
const planController = require("../controller/plan.js");
const authMiddleware = require("../middleware/auth.js");

// All routes protected
router.post("/create", authMiddleware, planController.createPlan);
router.get("/getPlans", authMiddleware, planController.getPlans);
router.put("/update/:id", authMiddleware, planController.updatePlan);
router.delete("/delete/:id", authMiddleware, planController.deletePlan);


module.exports = router;