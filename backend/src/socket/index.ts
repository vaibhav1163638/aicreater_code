import { emitAssignmentEvent } from "../lib/socket-state.js";
import { redisSubscriber } from "../config/redis.js";
import { GENERATION_EVENT_CHANNEL } from "./events.js";

export async function registerSocketBridges() {
  await redisSubscriber.subscribe(GENERATION_EVENT_CHANNEL);

  redisSubscriber.on("message", (_channel: string, message: string) => {
    try {
      const parsed = JSON.parse(message) as {
        assignmentId: string;
        event: string;
        payload: Record<string, unknown>;
      };

      emitAssignmentEvent(parsed.assignmentId, parsed.event, {
        assignmentId: parsed.assignmentId,
        ...parsed.payload,
      });
    } catch (error) {
      console.error("Failed to relay socket event", error);
    }
  });
}
