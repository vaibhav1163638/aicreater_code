import type { Request, Response } from "express";
import { ZodError } from "zod";
import {
  createAssignment,
  getAssignmentById,
  listAssignments,
  deleteAssignment,
} from "../services/assignment.service.js";
import { buildSourceMaterial } from "../services/file-parser.service.js";
import { createAssignmentSchema } from "../validators/assignment.js";

function parseQuestionTypes(value: unknown) {
  if (typeof value !== "string") {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

export async function createAssignmentController(req: Request, res: Response) {
  try {
    const parsed = createAssignmentSchema.parse({
      ...req.body,
      questionTypes: parseQuestionTypes(req.body.questionTypes),
    });

    const sourceMaterial = await buildSourceMaterial(req.file);
    const assignment = await createAssignment(parsed, sourceMaterial);

    return res.status(201).json({
      assignment,
      message: "Assignment created and queued for generation.",
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        message: "Validation failed.",
        errors: error.flatten(),
      });
    }

    // OCR readability failures are a client-side issue (bad image quality)
    const message = error instanceof Error ? error.message : "Unable to create assignment.";
    const isOcrError = message.includes("could not be read clearly");
    if (isOcrError) {
      return res.status(422).json({ message });
    }

    console.error(error);
    return res.status(500).json({ message });
  }
}

export async function getAssignmentController(req: Request, res: Response) {
  try {
    const assignmentId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const assignment = await getAssignmentById(assignmentId || "");

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    return res.json({ assignment });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Unable to fetch assignment." });
  }
}

export async function listAssignmentsController(_req: Request, res: Response) {
  try {
    const assignments = await listAssignments();
    return res.json({ assignments });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Unable to list assignments." });
  }
}

export async function deleteAssignmentController(req: Request, res: Response) {
  try {
    const assignmentId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const success = await deleteAssignment(assignmentId || "");
    
    if (!success) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    return res.json({ message: "Assignment deleted successfully." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Unable to delete assignment." });
  }
}
