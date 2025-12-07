import { getDbConnection } from "../config/db.js";
import {
  generateProposalComparison,
  generateStructuredRFP,
} from "../services/ai.service.js";

export const createRFPFromText = async (req, res, next) => {
  try {
    const { messages, current_rfp, saveRfp } = req.body;
    const result = await generateStructuredRFP(messages, current_rfp);

    if (saveRfp) {
      const conn = getDbConnection();
      await conn.run(
        `INSERT INTO rfps (title, structured_json) VALUES (?, ?)`,
        [
          result.updated_rfp.title || "Untitled RFP",
          JSON.stringify(result.updated_rfp),
        ]
      );
    }

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const getAllRFPs = async (req, res, next) => {
  try {
    const conn = getDbConnection();
    const rfps = await conn.all(`SELECT * FROM rfps ORDER BY id DESC`);
    res.json(rfps);
  } catch (err) {
    next(err);
  }
};

export const getRFPById = async (req, res, next) => {
  try {
    const conn = getDbConnection();
    const rfp = await conn.get(`SELECT * FROM rfps WHERE id = ?`, [
      req.params.id,
    ]);

    if (!rfp) return res.status(404).json({ error: "Not found" });

    res.json(rfp);
  } catch (err) {
    next(err);
  }
};

export const compareRfpPropasals = async (req, res, next) => {
  try {
    const rfpId = req.params.rfpId;
    const conn = getDbConnection();

    const rfp = await conn.get(`SELECT * FROM rfps WHERE id = ?`, [rfpId]);

    if (!rfp) {
      return res.status(404).json({ error: "RFP not found" });
    }

    const proposals = await conn.all(
      `SELECT * FROM proposals WHERE rfp_id = ?`,
      [rfp.id]
    );

    if (proposals.length === 0) {
      return res.json({
        rfp,
        proposals: [],
        comparison: null,
        summary: "No vendor proposals received for this RFP yet.",
      });
    }

    const result = await generateProposalComparison(
      rfp.structured_json,
      proposals
    );

    res.json({
      rfp,
      proposals,
      comparison: result.comparison_table,
      recommendation: result.recommendation,
      summary: result.summary,
    });
  } catch (err) {}
};

export const getRfpSummary = async (req, res, next) => {
  try {
    const conn = getDbConnection();
    const result = await conn.all(
      "SELECT r.id AS rfp_id, COUNT(p.id) AS proposal_count, title, r.created_at AS rfp_created_at FROM rfps r LEFT JOIN proposals p ON p.rfp_id = r.id GROUP BY r.id ORDER BY r.created_at DESC;"
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
};
