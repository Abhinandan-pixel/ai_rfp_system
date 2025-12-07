import express from "express";
import cors from "cors";
import initDB from "./config/db.js";
import rfpRoutes from "./routes/rfp.routes.js";
import vendorRoutes from "./routes/vendors.routes.js";
import { startMailtrapPolling } from "./jobs/mailtrapPoller.js";
import { startEmailProcessJob } from "./jobs/emailProcessJob.js";
import { VENDOR_EMAIL_QUEUE, VENDOR_EMAIL_SEND_QUEUE } from "./lib/constants.js";
import { startEmailSendJob } from "./jobs/vendorEmailSendJob.js";

const app = express();

const db = await initDB();
if (db) {
  startMailtrapPolling();
  startEmailProcessJob(VENDOR_EMAIL_QUEUE);
  startEmailSendJob(VENDOR_EMAIL_SEND_QUEUE);
}
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.use("/api/rfps", rfpRoutes);
app.use("/api/vendors", vendorRoutes);

app.use((err, req, res, next) => {
  console.error("Server Error:", err);
  res.status(500).json({ error: err.message || "Internal server error" });
});

export default app;
