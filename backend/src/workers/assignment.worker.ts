import mongoose from "mongoose";
import { Worker } from "bullmq";
import { env } from "../config/env.js";
import { initializeWorkerRedis, workerRedisConnection } from "../config/redis.js";
import {
  ASSIGNMENT_QUEUE_NAME,
  type AssignmentJobData,
} from "../queues/assignment.queue.js";
import { AssignmentModel } from "../models/Assignment.js";
import { generateAssessmentJson } from "../services/openrouter.service.js";
import { publishGenerationEvent } from "../socket/events.js";

let assignmentWorker: Worker<AssignmentJobData> | null = null;

export function createAssignmentWorker() {
  if (assignmentWorker) {
    return assignmentWorker;
  }

  assignmentWorker = new Worker<AssignmentJobData>(
    ASSIGNMENT_QUEUE_NAME,
    async (job) => {
      const assignmentId = String(job.data.assignmentId);
      const assignment = await AssignmentModel.findById(assignmentId);

      if (!assignment) {
        throw new Error("Assignment not found for generation job.");
      }

      assignment.status = "processing";
      assignment.progress = 15;
      assignment.generationError = null;
      await assignment.save();

      await publishGenerationEvent(assignmentId, "generation-started", {
        progress: assignment.progress,
        status: assignment.status,
      });

      assignment.progress = 40;
      await assignment.save();
      await publishGenerationEvent(assignmentId, "generation-progress", {
        progress: assignment.progress,
        status: assignment.status,
        message: "Generating question paper structure.",
      });

      const generatedPaper = await generateAssessmentJson({
        title: assignment.title,
        dueDate: assignment.dueDate.toISOString(),
        difficultyPreference: assignment.difficultyPreference,
        totalMarks: assignment.totalMarks,
        questionTypes: assignment.questionTypes,
        additionalInstructions: assignment.additionalInstructions,
        sourceMaterialText: assignment.sourceMaterial?.extractedText ?? null,
      });

      assignment.progress = 85;
      assignment.set("generatedPaper", generatedPaper);
      await assignment.save();
      await publishGenerationEvent(assignmentId, "generation-progress", {
        progress: assignment.progress,
        status: assignment.status,
        message: "Saving generated assessment and answers.",
      });

      assignment.status = "completed";
      assignment.progress = 100;
      await assignment.save();

      await publishGenerationEvent(assignmentId, "generation-complete", {
        progress: assignment.progress,
        status: assignment.status,
        generatedPaper,
      });

      return { assignmentId };
    },
    {
      connection: workerRedisConnection,
      concurrency: 2,
    },
  );

  assignmentWorker.on("ready", () => {
    console.info("Assignment worker is ready.");
  });

  assignmentWorker.on("failed", async (job, error) => {
    console.error("Worker job failed:", error);
    const assignmentId = job?.data?.assignmentId;
    if (!assignmentId) {
      return;
    }

    await AssignmentModel.findByIdAndUpdate(assignmentId, {
      status: "failed",
      progress: 100,
      generationError: error.message,
    });

    await publishGenerationEvent(assignmentId, "generation-failed", {
      progress: 100,
      status: "failed",
      error: error.message,
    });
  });

  return assignmentWorker;
}

export async function startAssignmentWorker() {
  await mongoose.connect(env.MONGO_URI);
  await initializeWorkerRedis();

  const worker = createAssignmentWorker();
  await worker.waitUntilReady();
  return worker;
}

startAssignmentWorker().catch((error) => {
  console.error("Failed to start assignment worker", error);
  process.exit(1);
});
