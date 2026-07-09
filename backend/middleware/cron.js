// const db = require("../config/db")
// exports.checkAndUpdateAllMembersStatus = async () => {
//     try {
//         console.log("Running cron for member expiry...");

//         // get all active members with plans
//         const [rows] = await db.query(`
//       SELECT m.id, m.gym_id, m.status, m.date_of_last_payment, p.name as plan_name
//       FROM members m
//       JOIN plan p ON m.plan_id = p.id
//       WHERE m.status = 'active'
//     `);

//         const today = new Date();

//         for (let member of rows) {

//             if (!member.date_of_last_payment) continue;

//             // extract months (e.g. "3 Month")
//             const months = parseInt(member.plan_name.split(" ")[0]);

//             const lastPayment = new Date(member.date_of_last_payment);
//             const expiryDate = new Date(lastPayment);
//             expiryDate.setMonth(expiryDate.getMonth() + months);

//             if (today > expiryDate) {
//                 await db.query(
//                     "UPDATE members SET status = 'pending' WHERE id = ? AND gym_id = ?",
//                     [member.id, member.gym_id]
//                 );

//                 console.log(`Member ${member.id} moved to pending`);
//             }
//         }

//         console.log("Cron job completed");

//     } catch (error) {
//         console.error("Cron error:", error);
//     }
// };

// exports.checkAndUpdateAllGymsStatus = async () => {
//     try {
//         console.log("Running cron for gym expiry...");

//         // ✅ Get all gyms
//         const [gyms] = await db.query(`
//             SELECT id, expiry_date, status
//             FROM gym
//         `);

//         const today = new Date();

//         for (let gym of gyms) {

//             // skip if no expiry date
//             if (!gym.expiry_date) continue;

//             const expiryDate = new Date(gym.expiry_date);

//             // ✅ If expired → inactive
//             if (today > expiryDate && gym.status !== "inactive") {
//                 await db.query(
//                     "UPDATE gym SET status = 'inactive' WHERE id = ?",
//                     [gym.id]
//                 );

//                 console.log(`Gym ${gym.id} set to inactive`);
//             }

//             // ✅ Optional: If not expired → active
//             if (today <= expiryDate && gym.status !== "active") {
//                 await db.query(
//                     "UPDATE gym SET status = 'active' WHERE id = ?",
//                     [gym.id]
//                 );

//                 console.log(`Gym ${gym.id} set to active`);
//             }
//         }

//         console.log("Gym cron job completed");

//     } catch (error) {
//         console.error("Gym cron error:", error);
//     }
// };

const db = require("../config/db");

// CHECK & UPDATE ALL MEMBERS STATUS
exports.checkAndUpdateAllMembersStatus = async () => {
    try {

        console.log("Running cron for member expiry...");

        // Get all active members
        const [rows] = await db.query(`
            SELECT 
                id,
                gym_id,
                status,
                plan_expiry_date
            FROM members
            WHERE status = 'active'
        `);

        const today = new Date();

        for (let member of rows) {

            // Skip if no expiry date
            if (!member.plan_expiry_date) continue;

            const expiryDate = new Date(member.plan_expiry_date);

            // Expired → Pending
            if (today > expiryDate) {

                await db.query(
                    "UPDATE members SET status = 'pending' WHERE id = ? AND gym_id = ?",
                    [member.id, member.gym_id]
                );

                console.log(`Member ${member.id} moved to pending`);
            }
        }

        console.log("Member cron job completed");

    } catch (error) {

        console.error("Member cron error:", error);
    }
};


// CHECK & UPDATE ALL GYMS STATUS
exports.checkAndUpdateAllGymsStatus = async () => {
    try {

        console.log("Running cron for gym expiry...");

        // Get all gyms
        const [gyms] = await db.query(`
            SELECT 
                id,
                expiry_date,
                status
            FROM gym
        `);

        const today = new Date();

        for (let gym of gyms) {

            // Skip if no expiry date
            if (!gym.expiry_date) continue;

            const expiryDate = new Date(gym.expiry_date);

            // Expired → inactive
            if (today > expiryDate && gym.status !== "inactive") {

                await db.query(
                    "UPDATE gym SET status = 'inactive' WHERE id = ?",
                    [gym.id]
                );

                console.log(`Gym ${gym.id} set to inactive`);
            }

            // Not expired → active
            if (today <= expiryDate && gym.status !== "active") {

                await db.query(
                    "UPDATE gym SET status = 'active' WHERE id = ?",
                    [gym.id]
                );

                console.log(`Gym ${gym.id} set to active`);
            }
        }

        console.log("Gym cron job completed");

    } catch (error) {

        console.error("Gym cron error:", error);
    }
};

