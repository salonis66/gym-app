const express = require("express");

const router = express.Router();

const upload =
  require("../middleware/uploadMiddleware");

const auth =
  require("../middleware/auth.js");

const {
  uploadImages,
  generateCard,
} = require(
  "../controller/cardController"
);

/*
|--------------------------------------------------------------------------
| UPLOAD IMAGES
|--------------------------------------------------------------------------
*/

router.post(

  "/upload-images",

  auth,

  upload.fields([
    {
      name: "profileImage",
      maxCount: 1,
    },
    {
      name: "gallery",
      maxCount: 10,
    },
  ]),

  uploadImages
);

/*
|--------------------------------------------------------------------------
| GENERATE CARD
|--------------------------------------------------------------------------
*/

router.post(

  "/generate",

  auth,

  generateCard
);

module.exports = router;