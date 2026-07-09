const db = require("../config/db");

// CREATE MEMBER
exports.createMember = async (req, res) => {
  try {
    const gym_id = req.user.id;

    const {
      plan_id,
      name,
      fees,
      contact,
      dob,
      date_of_last_payment
    } = req.body;

    // Validation
    if (!name || !plan_id || !fees || !contact) {
      return res.status(400).json({
        message: "Name, plan_id, fees and contact are required"
      });
    }
    
    // Check duplicate contact in same gym
const [existingMember] = await db.query(
  "SELECT id FROM members WHERE contact = ? AND gym_id = ?",
  [contact, gym_id]
);

if (existingMember.length > 0) {
  return res.status(400).json({
    message: "Member with this phone number already exists"
  });
}

    // Get plan duration
    const [plans] = await db.query(
      "SELECT duration FROM plan WHERE id = ? AND gym_id = ?",
      [plan_id, gym_id]
    );

    if (plans.length === 0) {
      return res.status(404).json({
        message: "Plan not found"
      });
    }

    const duration = plans[0].duration;

    // Calculate expiry date
    let expiryDate = null;

    if (date_of_last_payment) {
      expiryDate = new Date(date_of_last_payment);
      expiryDate.setMonth(expiryDate.getMonth() + duration);
    }

    const [result] = await db.query(
      `INSERT INTO members 
      (
        gym_id,
        plan_id,
        name,
        fees,
        contact,
        dob,
        date_of_last_payment,
        plan_expiry_date,
        status
      ) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?,  'active')`,
      [
        gym_id,
        plan_id,
        name,
        fees,
        contact,
        dob || null,
        date_of_last_payment || null,
        expiryDate
      ]
    );

    res.status(201).json({
      message: "Member created successfully",
      memberId: result.insertId,
      expiryDate
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// BULK CREATE MEMBERS
exports.bulkCreateMembers = async (req, res) => {
  try {
    const gym_id = req.user.id;

    const { members } = req.body;

    if (!members || !Array.isArray(members) || members.length === 0) {
      return res.status(400).json({
        message: "Members array is required"
      });
    }

    const values = [];

    for (const member of members) {

      const {
        plan_id,
        name,
        fees,
        contact,
        dob,
        date_of_last_payment
      } = member;

      if (!plan_id || !name || !fees || !contact) {
        return res.status(400).json({
          message: "plan_id, name, fees and contact are required for all members"
        });
      }
      
      // Check duplicate contact in same gym
const [existingMember] = await db.query(
  "SELECT id FROM members WHERE contact = ? AND gym_id = ?",
  [contact, gym_id]
);

if (existingMember.length > 0) {
  return res.status(400).json({
    message: "Member with this phone number already exists"
  });
}

      // Get plan duration
      const [plans] = await db.query(
        "SELECT duration FROM plan WHERE id = ? AND gym_id = ?",
        [plan_id, gym_id]
      );

      if (plans.length === 0) {
        return res.status(404).json({
          message: `Plan not found for member ${name}`
        });
      }

      const duration = plans[0].duration;

      // Calculate expiry
      let expiryDate = null;

      if (date_of_last_payment) {
        expiryDate = new Date(date_of_last_payment);
        expiryDate.setMonth(expiryDate.getMonth() + duration);
      }

      values.push([
        gym_id,
        plan_id,
        name,
        fees,
        contact,
        dob || null,
        date_of_last_payment || null,
        expiryDate,
        "active"
      ]);
    }

    const [result] = await db.query(
      `INSERT INTO members
      (
        gym_id,
        plan_id,
        name,
        fees,
        contact,
        dob,
        date_of_last_payment,
        plan_expiry_date,
        status
      )
      VALUES ?`,
      [values]
    );

    res.status(201).json({
      message: "Members added successfully",
      totalInserted: result.affectedRows
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
};

// GET MEMBER SOCIAL MEDIA LINKS
exports.getMembersSocialMedia = async (req, res) => {
  try {

    const gymId = req.user.id;

    const [members] = await db.query(
      `SELECT 
          id,
          name,
          contact,
          googleReview,
          insta,
          youtube,
          whatsapp,
          telegram,
          linkdin
       FROM members
       WHERE gym_id = ?`,
      [gymId]
    );

    res.status(200).json({
      success: true,
      totalMembers: members.length,
      data: members
    });

  } catch (error) {

    console.log("GET MEMBERS SOCIAL MEDIA ERROR:", error);

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.getMembersGoogleReview = async (req, res) => {
  try {

    const gymId = req.user.id;

    const [members] = await db.query(
      `SELECT 
          id,
          name,
          contact,
          googleReview
       FROM members
       WHERE gym_id = ?`,
      [gymId]
    );

    res.status(200).json({
      success: true,
      totalMembers: members.length,
      data: members
    });

  } catch (error) {

    console.log(
      "GET MEMBERS GOOGLE REVIEW ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// UPDATE MEMBER SOCIAL MEDIA STATUS
exports.updateMemberSocialMediaStatus = async (req, res) => {
  try {

    const {
      memberId,
      gymId,
      insta,
      youtube,
      whatsapp,
      googleReview,
      telegram,
      linkdin
    } = req.query;

    const [member] = await db.query(
      `SELECT * FROM members
       WHERE id = ? AND gym_id = ?`,
      [memberId, gymId]
    );

    if (member.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Member not found"
      });
    }

    await db.query(
      `UPDATE members
       SET
        insta = ?,
        youtube = ?,
        whatsapp = ?,
        googleReview = ?,
        telegram = ?,
        linkdin = ?
       WHERE id = ? AND gym_id = ?`,
      [
        insta ?? member[0].insta,
        youtube ?? member[0].youtube,
        whatsapp ?? member[0].whatsapp,
        googleReview ?? member[0].googleReview,
        telegram ?? member[0].telegram,
        linkdin ?? member[0].linkdin,
        memberId,
        gymId
      ]
    );

    res.status(200).json({
      success: true,
      message: "Member social media status updated successfully"
    });

  } catch (error) {

    console.log("UPDATE MEMBER SOCIAL STATUS ERROR:", error);

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// GET ALL MEMBERS
exports.getMembers = async (req, res) => {
  try {
    const gym_id = req.user.id;

    const [rows] = await db.query(`
      SELECT 
        m.*,
        p.name as plan_name,
        p.duration
      FROM members m
      JOIN plan p ON m.plan_id = p.id
      WHERE m.gym_id = ?
    `, [gym_id]);

    const today = new Date();

    for (let member of rows) {

      if (
        member.plan_expiry_date &&
        new Date(member.plan_expiry_date) < today &&
        member.status === "active"
      ) {
        await db.query(
          "UPDATE members SET status = 'pending' WHERE id = ?",
          [member.id]
        );

        member.status = "pending";
      }
    }

    res.json({
      count: rows.length,
      members: rows
    });

  } catch (error) {
    console.error("Error fetching members:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getActiveMembers = async (req, res) => {
  try {
    const gym_id = req.user.id;

    const [rows] = await db.query(`
      SELECT 
        m.*,
        p.name AS plan_name,
        p.duration
      FROM members m
      JOIN plan p ON m.plan_id = p.id
      WHERE m.gym_id = ?
      AND m.status = 'active'
    `, [gym_id]);

    res.status(200).json({
      success: true,
      count: rows.length,
      members: rows
    });

  } catch (error) {
    console.error("Error fetching active members:", error);

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// GET SINGLE MEMBER
exports.getMemberById = async (req, res) => {
  try {
    const memberId = req.params.id;
    const gym_id = req.user.id;

    const [rows] = await db.query(`
      SELECT 
        m.id,
        m.gym_id,
        m.plan_id,
        m.name,
        m.fees,
        m.contact,

        DATE_FORMAT(m.dob, '%Y-%m-%d') as dob,
        DATE_FORMAT(m.date_of_last_payment, '%Y-%m-%d') as date_of_last_payment,
        DATE_FORMAT(m.plan_expiry_date, '%Y-%m-%d') as plan_expiry_date,

        m.status,
        p.name as plan_name,
        p.duration

      FROM members m
      JOIN plan p ON m.plan_id = p.id
      WHERE m.id = ? AND m.gym_id = ?
    `, [memberId, gym_id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Member not found" });
    }

    const member = rows[0];

    const today = new Date();

    if (
      member.plan_expiry_date &&
      new Date(member.plan_expiry_date) < today &&
      member.status === "active"
    ) {

      await db.query(
        "UPDATE members SET status = 'pending' WHERE id = ? AND gym_id = ?",
        [member.id, member.gym_id]
      );

      member.status = "pending";
    }

    res.json(member);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE MEMBER
// UPDATE MEMBER
exports.updateMember = async (req, res) => {
  try {
    const memberId = req.params.id;
    const gym_id = req.user.id;

    // Existing member fetch
    const [members] = await db.query(
      "SELECT * FROM members WHERE id = ? AND gym_id = ?",
      [memberId, gym_id]
    );

    if (members.length === 0) {
      return res.status(404).json({
        message: "Member not found"
      });
    }

    const existingMember = members[0];

    // Request body values
    let {
      plan_id,
      name,
      fees,
      dob,
      contact,
      date_of_last_payment
    } = req.body;

    // Use old values if field not provided
    plan_id = plan_id ?? existingMember.plan_id;
    name = name ?? existingMember.name;
    fees = fees ?? existingMember.fees;
    dob = dob ?? existingMember.dob;
    contact = contact ?? existingMember.contact;
    date_of_last_payment =
      date_of_last_payment ??
      existingMember.date_of_last_payment;

    // Check duplicate contact
    const [duplicateMember] = await db.query(
      `SELECT id FROM members 
       WHERE contact = ? 
       AND gym_id = ?
       AND id != ?`,
      [contact, gym_id, memberId]
    );

    if (duplicateMember.length > 0) {
      return res.status(400).json({
        message: "Member with this phone number already exists"
      });
    }

    // Fetch plan duration
    const [plans] = await db.query(
      "SELECT duration FROM plan WHERE id = ? AND gym_id = ?",
      [plan_id, gym_id]
    );

    if (plans.length === 0) {
      return res.status(404).json({
        message: "Plan not found"
      });
    }

    const duration = Number(plans[0].duration);

    // Calculate expiry date
    let expiryDate = null;

    if (date_of_last_payment) {
      expiryDate = new Date(date_of_last_payment);

      expiryDate.setMonth(
        expiryDate.getMonth() + duration
      );
    }

    // Status calculation based on expiry
    let status = existingMember.status;

    if (expiryDate) {

      const today = new Date();

      // Remove time part
      today.setHours(0, 0, 0, 0);
      expiryDate.setHours(0, 0, 0, 0);

      if (expiryDate < today) {
        status = "pending";
      } else {
        status = "active";
      }
    }

    // Update member
    await db.query(
      `UPDATE members 
       SET 
          plan_id=?,
          name=?,
          fees=?,
          contact=?,
          dob=?,
          date_of_last_payment=?,
          plan_expiry_date=?,
          status=?
       WHERE id=? AND gym_id=?`,
      [
        plan_id,
        name,
        fees,
        contact,
        dob,
        date_of_last_payment,
        expiryDate,
        status,
        memberId,
        gym_id
      ]
    );

    res.json({
      message: "Member updated successfully",
      expiryDate,
      status
    });

  } catch (error) {

    console.error("Error updating member:", error);

    res.status(500).json({
      error: error.message
    });
  }
};


// GET ALL PENDING MEMBERS
exports.getPendingMembers = async (req, res) => {
  try {
    const gym_id = req.user.id;

    const [rows] = await db.query(
      `
      SELECT 
        m.*,
        p.name AS plan_name,
        p.duration
      FROM members m
      LEFT JOIN plan p 
        ON m.plan_id = p.id
      WHERE m.gym_id = ?
        AND LOWER(TRIM(m.status)) = 'pending'
      ORDER BY m.plan_expiry_date ASC
      `,
      [gym_id]
    );

    res.status(200).json({
      count: rows.length,
      members: rows,
    });

  } catch (error) {
    console.error("Error fetching pending members:", error);

    res.status(500).json({
      error: error.message,
    });
  }
};

// GET INACTIVE MEMBERS
exports.getInactiveMembers = async (req, res) => {
  try {
    const gym_id = req.user.id;

    const [rows] = await db.query(
      "SELECT * FROM members WHERE gym_id = ? AND status = 'inactive'",
      [gym_id]
    );

    res.json({
      count: rows.length,
      members: rows
    });

  } catch (error) {
    console.error("Error fetching inactive members:", error);
    res.status(500).json({ error: error.message });
  }
};

// DEACTIVATE MEMBER
exports.deactivateMember = async (req, res) => {
  try {
    const memberId = req.params.id;
    const gym_id = req.user.id;

    const [result] = await db.query(
      "UPDATE members SET status = 'inactive' WHERE id = ? AND gym_id = ?",
      [memberId, gym_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Member not found" });
    }

    res.json({ message: "Member deactivated successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ACTIVATE MEMBER
exports.activateMember = async (req, res) => {
  try {
    const memberId = req.params.id;
    const gym_id = req.user.id;

    // Get member + plan
    const [rows] = await db.query(`
      SELECT 
        m.plan_id,
        p.duration
      FROM members m
      JOIN plan p ON m.plan_id = p.id
      WHERE m.id = ? AND m.gym_id = ?
    `, [memberId, gym_id]);

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Member not found"
      });
    }

    const duration = rows[0].duration;

    // Today's date
    const today = new Date();

    // Calculate expiry
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + duration);

    // Update member
    await db.query(
      `UPDATE members 
       SET 
          status = 'active',
          date_of_last_payment = ?,
          plan_expiry_date = ?
       WHERE id = ? AND gym_id = ?`,
      [
        today,
        expiryDate,
        memberId,
        gym_id
      ]
    );

    res.json({
      message: "Member activated successfully",
      date_of_last_payment: today,
      expiryDate
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET MONTHLY EVENTS
exports.getMonthlyEvents = async (req, res) => {
  try {
    const gym_id = req.user.id;

    const [rows] = await db.query(`
      SELECT 
        name,
        dob
      FROM members
      WHERE gym_id = ?
      AND MONTH(dob) = MONTH(CURDATE())
    `, [gym_id]);

    const events = [];

    rows.forEach(member => {

      const currentMonth = new Date().getMonth() + 1;

      if (member.dob && new Date(member.dob).getMonth() + 1 === currentMonth) {
        events.push({
          name: member.name,
          type: "birthday",
          date: member.dob
        });
      }
    });

    const monthName = new Date().toLocaleString('default', {
      month: 'long'
    });

    res.json({
      month: monthName,
      count: events.length,
      events: events
    });

  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE MEMBER
exports.deleteMember = async (req, res) => {
  try {

    const memberId = req.params.id;
    const gym_id = req.user.id;

    /*
    |--------------------------------------------------------------------------
    | CHECK MEMBER EXISTS
    |--------------------------------------------------------------------------
    */

    const [members] = await db.query(
      `SELECT * FROM members 
       WHERE id = ? AND gym_id = ?`,
      [memberId, gym_id]
    );

    if (members.length === 0) {

      return res.status(404).json({
        success: false,
        message: "Member not found"
      });

    }

    /*
    |--------------------------------------------------------------------------
    | DELETE MEMBER
    |--------------------------------------------------------------------------
    */

    const [result] = await db.query(
      `DELETE FROM members 
       WHERE id = ? AND gym_id = ?`,
      [memberId, gym_id]
    );

    /*
    |--------------------------------------------------------------------------
    | RESPONSE
    |--------------------------------------------------------------------------
    */

    res.status(200).json({

      success: true,

      message: "Member deleted successfully",

      deletedMemberId: memberId

    });

  } catch (error) {

    console.log(
      "DELETE MEMBER ERROR:",
      error
    );

    res.status(500).json({

      success: false,

      error: error.message

    });

  }
};