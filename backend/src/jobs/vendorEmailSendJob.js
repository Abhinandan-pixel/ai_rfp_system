import { Worker } from "bullmq";
import IORedis from "ioredis";
import { generateVendorEmail } from "../services/ai.service.js";
import { sendEmail } from "../services/email.service.js";

const connection = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

export const startEmailSendJob = (queue) => {
  console.log("Starting Vendor Email Send job");

  const worker = new Worker(
    queue,
    async (job) => {
      const { rfp, vendor } = job.data;
      const { subject, body } = await generateVendorEmail(rfp, vendor.name);

      console.log(`Send RFP mail to ${vendor.name} at ${vendor.email}`);
      await sendEmail({
        to: vendor.email,
        subject,
        body,
      });
      console.log(`Successfully sent rfp: ${rfp.id} to vendor: ${vendor.name}`);
    },
    { connection, concurrency: 5 }
  );

  worker.on("completed", (job) => {
    console.log(`Job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    console.error(`Job ${job.id} failed:`, err.message);
  });
};
