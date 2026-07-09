const multer = require("multer");

const path = require("path");

const fs = require("fs");

/*
  ABSOLUTE TEMP PATH
*/

const tempDir = path.join(
  __dirname,
  "../temp"
);

/*
  CREATE TEMP FOLDER
*/

if (!fs.existsSync(tempDir)) {

  fs.mkdirSync(tempDir, {
    recursive: true,
  });

}

const storage = multer.diskStorage({

  destination: function (
    req,
    file,
    cb
  ) {

    cb(null, tempDir);

  },

  filename: function (
    req,
    file,
    cb
  ) {

    const uniqueName =
      Date.now() +
      path.extname(
        file.originalname
      );

    cb(null, uniqueName);

  },

});

const upload = multer({
  storage,
});

module.exports = upload;