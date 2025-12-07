import { Router } from "express";
import {
  getAllVendors,
  getVendorById,
  sendRfpToVendors,
} from "../controllers/vendors.controller.js";

const router = Router();

router.get("/", getAllVendors);
router.get("/:id", getVendorById);
router.post("/send", sendRfpToVendors);

export default router;
