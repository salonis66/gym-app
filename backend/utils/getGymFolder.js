const slugify = require("./slugify");

function getGymFolder(user) {

  return slugify(
    user
  );

}

module.exports = getGymFolder;