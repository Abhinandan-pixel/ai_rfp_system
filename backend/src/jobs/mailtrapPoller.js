import { fetchMailtrapMessages } from "../services/mailtrap.service.js";
import { getDbConnection } from "../config/db.js";
import { BullMQueue } from "../lib/queue.js";
import { VENDOR_EMAIL_QUEUE } from "../lib/constants.js";

const queue = BullMQueue(VENDOR_EMAIL_QUEUE);
export const startMailtrapPolling = () => {
  console.log("Mailtrap Poller started (polling every 1 minute)...");
  runPoller();
  setInterval(runPoller, 60 * 1000);
};

const runPoller = async () => {
  try {
    const conn = getDbConnection();

    const state = await conn.get(
      `SELECT value FROM mailtrap_state where last_id='last_message_id'`
    );

    const lastProcessedId = Number(state?.value || 0);

    let page = 1;
    let newMessages = [];
    let keepFetching = true;

    while (keepFetching) {
      const messages = await fetchMailtrapMessages(page);
      if (messages.length === 0) break;

      const filtered = messages.filter((m) => m.id > lastProcessedId);
      newMessages.push(...filtered);

      if (filtered.length === 0) keepFetching = false;
      else page++;
    }

    if (newMessages.length === 0) return;

    console.log(`Found ${newMessages.length} new vendor emails.`);

    newMessages.sort((a, b) => a.id - b.id);

    for (const msg of newMessages) {
      await queue.add("process-email", {
        messageId: msg.id,
        from: msg.from_email,
      });
    }

    const maxId = Math.max(...newMessages.map((m) => m.id));
    await conn.run(
      `UPDATE mailtrap_state SET value = ? WHERE last_id = 'last_message_id'`,
      [String(maxId)]
    );

    console.log(`Queued ${newMessages.length} emails.`);
  } catch (err) {
    console.error("Poller error:", err);
  }
};
