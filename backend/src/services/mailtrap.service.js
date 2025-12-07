import axios from "axios";

const base = `https://mailtrap.io/api/accounts/${process.env.MAILTRAP_ACC_ID}/inboxes/${process.env.MAILTRAP_INBOX_ID}`;

const headers = {
  "Api-Token": process.env.MAILTRAP_API_KEY
};

export const fetchMailtrapMessages = async (page = 1) => {
  const url = `${base}/messages?page=${page}`;
  const res = await axios.get(url, { headers });
  return res.data;
};

export const fetchMailtrapEmailBody = async (messageId) => {
  const url = `${base}/messages/${messageId}/body.txt`;
  const res = await axios.get(url, { headers });
  return res.data;
};
