const fs = require("fs-extra");
const sharp = require("sharp");
const path = require("path");
const db = require("../config/db");

const {
  generateDigitalCard,
} = require("../services/cardGeneratorService");

const slugify = require("../utils/slugify");

const {
  uploadFileToGithub,
  getFolderImages,
  deleteFileFromGithub,
  checkFileExists,
} = require("../services/githubService");

/*
|--------------------------------------------------------------------------
| UPLOAD IMAGES
|--------------------------------------------------------------------------
*/
exports.uploadImages = async (req, res) => {

  try {

    const gymFolder = slugify(req.user.username);

    /*
      PROFILE IMAGE
    */
    let profileImage = "";

    if (req.files.profileImage && req.files.profileImage[0]) {

      const file = req.files.profileImage[0];

      const outputPath = path.join(__dirname, "../temp/profile.webp");

      await sharp(file.path)
        .resize({ width: 1200, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(outputPath);

      const fileBuffer = await fs.readFile(outputPath);

      const githubPath =
        `${gymFolder}/images/profile/profile.webp`;

      const uploadResponse = await uploadFileToGithub({
        filePath: githubPath,
        content:  fileBuffer,
        message:  "Upload profile image",
      });

      profileImage = uploadResponse.url;

      await fs.remove(file.path);
      await fs.remove(outputPath);

    }

    /*
      GALLERY — max 4 images
    */
    let gallery = [];

    if (req.files.gallery) {

      if (req.files.gallery.length > 4) {
        return res.status(400).json({
          success: false,
          message: "Maximum 4 gallery images allowed",
        });
      }

      /*
        DELETE OLD GALLERY IMAGES
      */
      const galleryFolder = `${gymFolder}/images/gallery`;

      try {

        const oldImages = await getFolderImages(galleryFolder);

        for (const imageUrl of oldImages) {
          const fileName = imageUrl.split("/").pop();
          await deleteFileFromGithub(
            `${galleryFolder}/${fileName}`,
            "Delete old gallery image"
          );
        }

      } catch (err) {
        console.log("Old gallery delete error:", err.message);
      }

      /*
        UPLOAD NEW IMAGES
      */
      for (const file of req.files.gallery) {

        const fileName =
          `${Date.now()}-${file.originalname.split(".")[0]}.webp`;

        const outputPath =
          path.join(__dirname, `../temp/${fileName}`);

        await sharp(file.path)
          .resize({ width: 1200, withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(outputPath);

        const fileBuffer = await fs.readFile(outputPath);

        const githubPath = `${galleryFolder}/${fileName}`;

        const uploadResponse = await uploadFileToGithub({
          filePath: githubPath,
          content:  fileBuffer,
          message:  "Upload gallery image",
        });

        gallery.push(uploadResponse.url);

        await fs.remove(file.path);
        await fs.remove(outputPath);

      }

    }

    return res.json({ success: true });

  } catch (error) {

    console.log(error);
    return res.status(500).json({
      success: false,
      error: error.message,
    });

  }

};

/*
|--------------------------------------------------------------------------
| GENERATE CARD
|--------------------------------------------------------------------------
*/
exports.generateCard = async (req, res) => {

  try {

    console.log(req.body);

    const cardData = req.body;

    /*
      PARSE JSON FIELDS
    */
    cardData.services = JSON.parse(cardData.services || "[]");
    cardData.offers   = JSON.parse(cardData.offers   || "[]");
    cardData.contact  = JSON.parse(cardData.contact  || "{}");
    cardData.social   = JSON.parse(cardData.social   || "{}");

    const gymFolder = slugify(req.user.username);

    /*
      PROFILE IMAGE
    */
    const profilePath =
      `${gymFolder}/images/profile/profile.webp`;

    const profileExists = await checkFileExists(profilePath);

    cardData.profileImage = profileExists
      ? `${process.env.GITHUB_BASE_URL}/${profilePath}`
      : "";

    /*
      GALLERY IMAGES
    */
    cardData.gallery =
      await getFolderImages(`${gymFolder}/images/gallery`);

    /*
      GENERATE CARD
      (sanitization of social links and cardUrl injection
       happens inside generateDigitalCard)
    */
    const url = await generateDigitalCard(
      req.user.username,
      cardData
    );

    /*
      SAVE DIGITAL CARD URL TO DB
    */
    const [gymRows] = await db.query(
      `SELECT socialMediaLinks FROM gym WHERE id = ?`,
      [req.user.id]
    );

    if (gymRows.length > 0) {

      let socialMediaLinks = {};

      if (gymRows[0].socialMediaLinks) {
        try {
          socialMediaLinks = JSON.parse(gymRows[0].socialMediaLinks);
        } catch (e) {
          socialMediaLinks = {};
        }
      }

      socialMediaLinks.digitalCard = url;

      await db.query(
        `UPDATE gym SET socialMediaLinks = ? WHERE id = ?`,
        [JSON.stringify(socialMediaLinks), req.user.id]
      );

    }

    return res.json({ success: true, url });

  } catch (error) {

    console.log(error);
    return res.status(500).json({
      success: false,
      error: error.message,
    });

  }

};