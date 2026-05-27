import { Types } from "mongoose";
import { ensureRedisCompatibility } from "../config/redis.js";
import { AssignmentModel } from "../models/Assignment.js";
import { addAssignmentJob } from "../queues/assignment.queue.js";
import type { AssignmentPayload, SourceMaterial } from "../types/assessment.js";

export async function createAssignment(
  input: AssignmentPayload,
  sourceMaterial?: SourceMaterial,
) {
  await ensureRedisCompatibility();

  const assignment = new AssignmentModel({
    ...input,
    dueDate: new Date(input.dueDate),
    ...(sourceMaterial ? { sourceMaterial } : {}),
    status: "queued",
    progress: 5,
  });
  await assignment.save();
  console.log('Created assignment with timeAllowed:', assignment.timeAllowed);

  try {
    await addAssignmentJob({ assignmentId: assignment._id.toString() });
  } catch (error) {
    await AssignmentModel.deleteOne({ _id: assignment._id });
    throw error;
  }

  return assignment;
}

export async function getAssignmentById(assignmentId: string) {
  if (!Types.ObjectId.isValid(assignmentId)) {
    return null;
  }

  return AssignmentModel.findById(assignmentId).lean();
}

export async function listAssignments() {
  return AssignmentModel.find().sort({ createdAt: -1 }).lean();
}

export async function deleteAssignment(assignmentId: string) {
  if (!Types.ObjectId.isValid(assignmentId)) {
    return false;
  }
  const result = await AssignmentModel.deleteOne({ _id: assignmentId });
  return result.deletedCount === 1;
}
