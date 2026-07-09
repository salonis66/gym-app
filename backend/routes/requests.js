// routes/requestsRoutes.js

const express = require("express");
const router = express.Router();
const requestsController = require("../controller/requestsController");
const { verifyToken: verifyAdminToken } = require("../middleware/adminAuth");
const  verifyGymToken  = require("../middleware/auth");






// 🟢 Gym creates request
router.post("/create", verifyGymToken, requestsController.createRequest);

router.get("/", verifyAdminToken, requestsController.getAllRequests);
router.get("/latest", verifyAdminToken, requestsController.getLatestRequest);
router.post("/update-data",verifyAdminToken,requestsController.updateGymData);
router.delete("/:id", verifyAdminToken, requestsController.deleteRequest);



module.exports = router;