import { Queue } from "bullmq";
import { queueRedisConnection } from "../config/redis.js";

export const ASSIGNMENT_QUEUE_NAME = "assessment-generation";

export interface AssignmentJobData {
  assignmentId: string;
}

export const assignmentQueue = new Queue<AssignmentJobData>(ASSIGNMENT_QUEUE_NAME, {
  connection: queueRedisConnection,
  defaultJobOptions: {
    removeOnComplete: 50,
    removeOnFail: 100,
  },
});

export function addAssignmentJob(data: AssignmentJobData) {
  return assignmentQueue.add("generate-assessment", data);
}
