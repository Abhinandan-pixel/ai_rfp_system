import { Worker } from "bullmq";
import IORedis from "ioredis";
import { fetchMailtrapEmailBody } from "../services/mailtrap.service.js";
import { parseVendorProposal } from "../services/ai.service.js";
import { getDbConnection } from "../config/db.js";

const connection = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

export const startEmailProcessJob = (queue) => {
  console.log("Starting Vendor Email Parsing job");

  const worker = new Worker(
    queue,
    async (job) => {
      const { messageId, from } = job.data;
      const conn = getDbConnection();

      console.log(`Processing email ${messageId} from ${from}`);

      const body = await fetchMailtrapEmailBody(messageId);
      const vendor = await conn.get("SELECT id FROM VENDORS where email=?", [
        from,
      ]);

      if (!vendor || vendor.id == null) {
        console.log("Vendor not found.Not processing the mail..");
        return;
      }

      let structuredProposal;
      try {
        structuredProposal = await parseVendorProposal(body);
      } catch (err) {
        console.error("Email parsing error:", err);
        throw err;
      }
      console.log(
        `Structured proposal from ${from}: ${JSON.stringify(
          structuredProposal
        )}`
      );
      const rfp = await conn.get(`SELECT id from RFPS WHERE ID=?`, [
        Number(structuredProposal.rfp_id),
      ]);

      if (!rfp || rfp.id == null) {
        console.log(`Unknown rfp id. Rejected proposal from ${from}`);
        return;
      }

      if (structuredProposal.invalid) {
        console.log(
          `Email is missing important details. Rejected proposal from: ${from}`
        );
        return;
      }

      await conn.run(
        `INSERT INTO PROPOSALS (rfp_id, vendor_id, structured_json) VALUES(?,?,?)`,
        [rfp.id, vendor.id, JSON.stringify(structuredProposal)]
      );

      console.log(`Saved proposal from ${from}`);
    },
    {
      connection,
      concurrency: 5,
    }
  );

  worker.on("completed", (job) => {
    console.log(`Job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    console.error(`Job ${job.id} failed:`, err.message);
  });
};
