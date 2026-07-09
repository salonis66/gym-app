const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

//register

exports.registerGym = async (req, res) => {
  try {

    const {
      name,
      phone,
      email,
      password,
      payment
    } = req.body;

    // Validation
    if (!phone || !email || !password) {
      return res.status(400).json({
        error: "Phone, email and password are required"
      });
    }
    
    const [existingGym] = await db.query(
  `SELECT * FROM gym WHERE email = ? OR phone = ?`,
  [email, phone]
);

if (existingGym.length > 0) {

  if (existingGym[0].email === email) {
    return res.status(400).json({
      error: "Email already registered"
    });
  }

  if (existingGym[0].phone === phone) {
    return res.status(400).json({
      error: "Phone number already registered"
    });
  }
}

    // Current date
    const today = new Date();

    // Date of joining = today
    const date_of_joining = today;

    // Last payment date = today
    const date_of_last_payment = today;

    // Expiry date = 1 year after last payment date
    const expiry_date = new Date(today);
    expiry_date.setFullYear(expiry_date.getFullYear() + 1);

    // Default status
    const status = "active";

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert gym
    const [result] = await db.query(
      `INSERT INTO gym
      (
        name,
        phone,
        email,
        password,
        payment,
        date_of_joining,
        date_of_last_payment,
        expiry_date,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        phone,
        email,
        hashedPassword,
        payment,
        date_of_joining,
        date_of_last_payment,
        expiry_date,
        status
      ]
    );

    console.log("GYM INSERTED");

    const gymId = result.insertId;

    // JWT Token
    const token = jwt.sign(
      {
        id: gymId,
        username: name // gym name in token
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    res.status(201).json({
      message: "Gym registered successfully",
      token
    });

  } catch (error) {

    console.log("FULL ERROR:", error);

    res.status(500).json({
      error: error.message
    });
  }
};

//login

exports.loginGym = async (req, res) => {
  try {

    const { login, password } = req.body;

    // Validation
    if (!login || !password) {
      return res.status(400).json({
        message: "Phone/Email and password are required"
      });
    }

    // Find user by email OR phone
    const [rows] = await db.query(
      `SELECT * FROM gym 
       WHERE email = ? OR phone = ?`,
      [login, login]
    );

    // User not found
    if (rows.length === 0) {
      return res.status(400).json({
        message: "Invalid email or phone"
      });
    }

    const gym = rows[0];

    // Check status
    if (gym.status === "inactive") {
      return res.status(403).json({
        message: "Gym account is inactive"
      });
    }

    if (gym.status === "pending") {
      return res.status(403).json({
        message: "Gym approval pending"
      });
    }

    // Password check
    const isMatch = await bcrypt.compare(password, gym.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password"
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: gym.id,
        username: gym.name
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    // Success response
    res.status(200).json({
      message: "Login successful",
      token
    });

  } catch (error) {

    console.log("LOGIN ERROR:", error);

    res.status(500).json({
      error: error.message
    });
  }
};


// al gyms Data 

exports.getAllGyms = async (req, res) => {
  try {
    const [gyms] = await db.query(
      "SELECT * FROM gym ORDER BY id DESC"
    );

    res.status(200).json({
      count: gyms.length,
      gyms
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching gyms",
      error: error.message
    });
  }
};

// ================= GET GYM =================

exports.getGymById = async (req, res) => {
  try {

    const gymId = req.user.id;

    const [rows] = await db.query(
      `SELECT 
          id,
          name,
          owner_name,
          phone,
          email,
          expiry_date,
          websiteLink,
          address,
          socialMediaLinks
       FROM gym
       WHERE id = ?`,
      [gymId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Gym not found"
      });
    }

    // Parse JSON field
    rows[0].socialMediaLinks =
      rows[0].socialMediaLinks
        ? JSON.parse(rows[0].socialMediaLinks)
        : {};

    res.json(rows[0]);

  } catch (error) {

    console.log("GET GYM ERROR:", error);

    res.status(500).json({
      error: error.message
    });
  }
};




// ================= UPDATE GYM =================

exports.updateGym = async (req, res) => {
  try {

    const gymId = req.user.id;

    const {
      name,
      owner_name,
      phone,
      email,
      address,
      websiteLink,
 

      // social links
      googleReview,
      insta,
      youtube,
      whatsapp,
      telegram,
      linkdin

    } = req.body;

    // Get existing gym
    const [existingGym] = await db.query(
      "SELECT * FROM gym WHERE id = ?",
      [gymId]
    );

    if (existingGym.length === 0) {
      return res.status(404).json({
        message: "Gym not found"
      });
    }

    const gym = existingGym[0];

    // Existing social links
    let existingSocial = {};

    if (gym.socialMediaLinks) {
      existingSocial =
        typeof gym.socialMediaLinks === "string"
          ? JSON.parse(gym.socialMediaLinks)
          : gym.socialMediaLinks;
    }

    // Merge old + new values
    const updatedSocialMediaLinks = {
      googleReview:
        googleReview ?? existingSocial.googleReview ?? "",

      instagram:
        insta ?? existingSocial.instagram ?? "",

      youtube:
        youtube ?? existingSocial.youtube ?? "",

      whatsapp:
        whatsapp ?? existingSocial.whatsapp ?? "",

      telegram:
        telegram ?? existingSocial.telegram ?? "",

      linkedin:
        linkdin ?? existingSocial.linkedin ?? ""
    };

    // Update gym
    await db.query(
      `UPDATE gym 
       SET 
        name = ?,
        owner_name = ?,
        phone = ?,
        email = ?,
        address = ?,
        websiteLink = ?,
        socialMediaLinks = ?
       WHERE id = ?`,
      [
        name ?? gym.name,
        owner_name ?? gym.owner_name,
        phone ?? gym.phone,
        email ?? gym.email,
        address ?? gym.address,
        websiteLink ?? gym.websiteLink,
        JSON.stringify(updatedSocialMediaLinks),
        gymId
      ]
    );

    res.json({
      message: "Gym updated successfully"
    });

  } catch (error) {

    console.log("UPDATE GYM ERROR:", error);

    res.status(500).json({
      error: error.message
    });
  }
};
exports.deactivateGym = async (req, res) => {
  try {
    const gymId = req.user.id;
   

    const [result] = await db.query(
      "UPDATE gym SET status = 'inactive' WHERE id = ?",
      [gymId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Gym not found" });
    }

    res.json({ message: "Gym deactivated successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.activateGym = async (req, res) => {
  
  try {
    const gymId = req.params.id;
    // 🔒 Validation
    if (!gymId) {
      return res.status(400).json({ message: "Gym ID is required" });
    }

    const [result] = await db.query(
      "UPDATE gym SET status = ? WHERE id = ?",
      ['active', gymId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Gym not found" });
    }

    res.json({ message: "Gym activated successfully" });

  } catch (error) {
    console.error(error); // debugging ke liye
    res.status(500).json({ error: error.message });
  }
};


const slugify = require("../utils/slugify");

const {
  deleteFileFromGithub,
  getFolderImages
} = require("../services/githubService");

/*
|--------------------------------------------------------------------------
| DELETE GYM
|--------------------------------------------------------------------------
*/
exports.deleteGym = async (req, res) => {

  const connection = await db.getConnection();

  try {

    await connection.beginTransaction();

    const gymId = req.user.id;

    // Get password from request
    const { password } = req.body;

    /*
    |--------------------------------------------------------------------------
    | VALIDATION
    |--------------------------------------------------------------------------
    */

    if (!password) {

      await connection.rollback();

      return res.status(400).json({

        success: false,

        error: "Password is required"

      });

    }

    /*
    |--------------------------------------------------------------------------
    | CHECK GYM EXISTS
    |--------------------------------------------------------------------------
    */

    const [gymRows] = await connection.query(
      `SELECT * FROM gym WHERE id = ?`,
      [gymId]
    );

    if (gymRows.length === 0) {

      await connection.rollback();

      return res.status(404).json({

        success: false,

        error: "Gym not found"

      });

    }

    const gym = gymRows[0];

    /*
    |--------------------------------------------------------------------------
    | PASSWORD CHECK
    |--------------------------------------------------------------------------
    */

    const isMatch = await bcrypt.compare(
      password,
      gym.password
    );

    if (!isMatch) {

      await connection.rollback();

      return res.status(400).json({

        success: false,

        error: "Invalid password"

      });

    }

    /*
    |--------------------------------------------------------------------------
    | GYM FOLDER
    |--------------------------------------------------------------------------
    */

    const gymFolder =
      slugify(gym.name);

    /*
    |--------------------------------------------------------------------------
    | DELETE VCARD FILES
    |--------------------------------------------------------------------------
    */

    const filesToDelete = [

      `${gymFolder}/index.html`,
      `${gymFolder}/style.css`,
      `${gymFolder}/app.js`,
      `${gymFolder}/qr.png`,
      `${gymFolder}/contact.vcf`,
      `${gymFolder}/images/profile/profile.webp`

    ];

    for (const file of filesToDelete) {

      try {

        await deleteFileFromGithub(
          file,
          `Delete ${file}`
        );

      } catch (err) {

        console.log(
          `Failed to delete ${file}:`,
          err.message
        );

      }

    }

    /*
    |--------------------------------------------------------------------------
    | DELETE GALLERY IMAGES
    |--------------------------------------------------------------------------
    */

    try {

      const galleryFolder =
        `${gymFolder}/images/gallery`;

      const oldImages =
        await getFolderImages(galleryFolder);

      for (const imageUrl of oldImages) {

        const fileName =
          imageUrl
            .split("/")
            .pop();

        await deleteFileFromGithub(

          `${galleryFolder}/${fileName}`,

          "Delete gallery image"

        );

      }

    } catch (err) {

      console.log(
        "Gallery delete error:",
        err.message
      );

    }

    /*
    |--------------------------------------------------------------------------
    | DELETE DATABASE TABLE DATA
    |--------------------------------------------------------------------------
    */

    // Members
    await connection.query(
      `DELETE FROM members WHERE gym_id = ?`,
      [gymId]
    );

    // Plans
    await connection.query(
      `DELETE FROM plan WHERE gym_id = ?`,
      [gymId]
    );

    /*
    |--------------------------------------------------------------------------
    | DELETE GYM
    |--------------------------------------------------------------------------
    */

    await connection.query(
      `DELETE FROM gym WHERE id = ?`,
      [gymId]
    );

    /*
    |--------------------------------------------------------------------------
    | COMMIT
    |--------------------------------------------------------------------------
    */

    await connection.commit();

    return res.status(200).json({

      success: true,

      message:
        "Gym and all related data deleted successfully"

    });

  } catch (error) {

    await connection.rollback();

    console.log(
      "DELETE GYM ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      error: error.message

    });

  } finally {

    connection.release();

  }

};