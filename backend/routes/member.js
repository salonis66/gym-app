const express = require("express");
const router = express.Router();
const membersController = require("../controller/member.js");
const authMiddleware = require("../middleware/auth.js"); // assuming auth

// CREATE
router.post("/create", authMiddleware, membersController.createMember);
router.post(
  '/bulk-members',authMiddleware,membersController.bulkCreateMembers
);

// GET ALL
router.get("/getAllMembers", authMiddleware, membersController.getActiveMembers);



router.get("/social-media",authMiddleware, membersController.getMembersSocialMedia);

router.get("/google-reviews",authMiddleware, membersController.getMembersGoogleReview);


router.put(
  "/update-social-status",
  membersController.updateMemberSocialMediaStatus
);

// GET ONE
router.get("/getOne/:id", authMiddleware, membersController.getMemberById);

// UPDATE
router.put("/update/:id", authMiddleware, membersController.updateMember);

// delete memebr 
router.delete(
  "/delete-member/:id",
authMiddleware,
  membersController.deleteMember
);

// pending members
router.get("/pending", authMiddleware, membersController.getPendingMembers);
// inactive members
router.get("/inactive", authMiddleware, membersController.getInactiveMembers);


// DEACTIVATE (instead of delete)
router.put("/deactivate/:id", authMiddleware, membersController.deactivateMember);

// ACTIVATE
router.put("/activate/:id", authMiddleware, membersController.activateMember);

//get birthday aniversary
router.get("/monthly-events", authMiddleware, membersController.getMonthlyEvents);

module.exports = router;