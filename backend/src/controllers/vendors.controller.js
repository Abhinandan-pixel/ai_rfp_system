import { getDbConnection } from "../config/db.js";
import { VENDOR_EMAIL_SEND_QUEUE } from "../lib/constants.js";
import { BullMQueue } from "../lib/queue.js";

const queue = BullMQueue(VENDOR_EMAIL_SEND_QUEUE);

export const sendRfpToVendors = async (req, res, next) => {
  try {
    const { vendor_ids, rfp_id } = req.body;

    if (!vendor_ids?.length || !rfp_id) {
      return res
        .status(400)
        .json({ error: "vendor_ids and rfp_id are required" });
    }

    const conn = getDbConnection();
    const rfp = await conn.get(`SELECT * FROM RFPS WHERE id = ?`, [rfp_id]);
    if (!rfp) return res.status(404).json({ error: "RFP not found" });

    const placeholders = vendor_ids.map(() => "?").join(",");
    const vendors = await conn.all(
      `SELECT * FROM VENDORS WHERE id in (${placeholders})`,
      vendor_ids
    );

    if (!vendors.length)
      return res.status(404).json({ error: "Vendors not found" });

    // Send email for each vendor
    const results = [];

    for (const vendor of vendors) {
      await queue.add("send-mail", {
        rfp: rfp,
        vendor: vendor,
      });
      results.push({ vendor: vendor.email, status: "sent" });
    }

    res.json({
      message: "RFP sent to vendors successfully",
      results,
    });
  } catch (err) {
    next(err);
  }
};

export const receiveVendorEmail = async (req, res, next) => {
  console.log(req.body);
  res.json({ status: "received" });
};

export const getAllVendors = async (req, res, next) => {
  try {
    const conn = getDbConnection();
    const vendors = await conn.all(`SELECT * FROM vendors ORDER BY id DESC`);
    res.json(vendors);
  } catch (err) {
    next(err);
  }
};

export const getVendorById = async (req, res, next) => {
  try {
    const conn = getDbConnection();
    const vendor = await conn.get(`SELECT * FROM vendors where id = ?`, [
      req.params.id,
    ]);
    res.json(vendor);
  } catch (err) {
    next(err);
  }
};
