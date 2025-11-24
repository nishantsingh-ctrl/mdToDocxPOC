import express from "express";
import { convertLocal } from "../controller/convertLocal.controller.js";

const router = express.Router();

router.get("/convert/local", convertLocal);

export default router;
