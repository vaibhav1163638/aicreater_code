import { redisPublisher } from "../config/redis.js";

const CHANNEL = "assignment-generation-events";

export async function publishGenerationEvent(
  assignmentId: string,
  event: string,
  payload: Record<string, unknown>,
) {
  await redisPublisher.publish(
    CHANNEL,
    JSON.stringify({
      assignmentId,
      event,
      payload,
    }),
  );
}

export { CHANNEL as GENERATION_EVENT_CHANNEL };
