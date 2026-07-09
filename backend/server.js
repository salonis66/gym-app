require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cron = require("node-cron");
const puppeteer = require("puppeteer");

const gymRoutes = require("./routes/gym.js");
const planRoutes = require("./routes/plan.js");
const memberRoutes = require("./routes/member.js")
const axios = require("axios");;
const { checkAndUpdateAllMembersStatus } = require("./middleware/cron.js");

const { checkAndUpdateAllGymsStatus } = require("./middleware/cron.js");

// run every day at midnight
cron.schedule("0 0 * * * *", () => {
    checkAndUpdateAllGymsStatus();
});


// run every second
// cron.schedule("* * * * * *", async () => {
//   await checkAndUpdateAllMembersStatus();
//   console.log("Running cron for member expiry...");
// });

// run every day at midnight
cron.schedule("0 0 * * * *", async () => {
  await checkAndUpdateAllMembersStatus();
  console.log("Running cron for member expiry...");
});

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(helmet());
app.use(morgan("combined"));

const adminRoutes = require("./routes/admin.js");
const requestRoutes = require("./routes/requests.js");
app.use("/requests", requestRoutes);
app.use("/admin", adminRoutes);
app.use("/gym", gymRoutes);
app.use("/plan", planRoutes);
app.use("/member", memberRoutes);
app.use(
  "/api/card",
  require("./routes/cardRoutes")
);

app.get("/", (req, res) => {
  res.send("API is working 🚀");
});

app.get("/check-cors", (req, res) => {
  res.json({ message: "CORS test" });
});

app.get("/test-env", (req, res) => {
  res.json({
    db_host: process.env.DB_HOST,
    db_user: process.env.DB_USER,
  });
});


//insta api 



cron.schedule("0 0 * * *", async () => {
  try {
    await checkAndUpdateAllMembersStatus();
    console.log("Running cron for member expiry...");
  } catch (err) {
    console.error("Cron error:", err);
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`listening on ${PORT}`);
});