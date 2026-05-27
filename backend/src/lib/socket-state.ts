import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { env } from "../config/env.js";

let io: Server | null = null;

export function createSocketServer(server: HttpServer) {
  io = new Server(server, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    socket.on("join-assignment", (assignmentId: string) => {
      socket.join(`assignment:${assignmentId}`);
    });

    socket.on("leave-assignment", (assignmentId: string) => {
      socket.leave(`assignment:${assignmentId}`);
    });
  });

  return io;
}

export function getIo() {
  if (!io) {
    throw new Error("Socket server has not been initialized.");
  }

  return io;
}

export function emitAssignmentEvent(
  assignmentId: string,
  event: string,
  payload: Record<string, unknown>,
) {
  if (!io) {
    return;
  }

  io.to(`assignment:${assignmentId}`).emit(event, payload);
}
