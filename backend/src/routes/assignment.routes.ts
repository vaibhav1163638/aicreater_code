import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import {
  createAssignmentController,
  getAssignmentController,
  listAssignmentsController,
  deleteAssignmentController,
} from "../controllers/assignment.controller.js";

const uploadDirectory = path.resolve("uploads");
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDirectory),
  filename: (_req, file, cb) => {
    const safeName = `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/pdf",
      "text/plain",
      "image/png",
      "image/jpeg",
      "image/webp"
    ];
    
    if (!allowed.includes(file.mimetype)) {
      cb(new Error("Only PDF, text, and images are supported."));
      return;
    }

    cb(null, true);
  },
});

export const assignmentRouter = Router();

assignmentRouter.get("/", listAssignmentsController);
assignmentRouter.get("/:id", getAssignmentController);
assignmentRouter.post("/", upload.single("material"), createAssignmentController);
assignmentRouter.delete("/:id", deleteAssignmentController);
