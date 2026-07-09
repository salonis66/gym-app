const express = require("express");
const router = express.Router();
const gymController = require("../controller/gym.js");
const auth = require("../middleware/auth.js");


router.post("/register", gymController.registerGym);
router.post("/login", gymController.loginGym);

// 📊 Read
router.get("/all", gymController.getAllGyms);
router.get("/profile", auth, gymController.getGymById);

// ✏️ Update
router.put("/update", auth, gymController.updateGym);

// ❌ Delete
router.put("/deactivate",gymController.deactivateGym);
router.put("/activate/:id",  gymController.activateGym);
router.delete("/delete-gym",auth, gymController.deleteGym);

module.exports = router;