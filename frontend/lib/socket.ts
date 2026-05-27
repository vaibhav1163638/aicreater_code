"use client";

import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket() {
  if (socket) {
    return socket;
  }

  const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL;
  if (!socketUrl) {
    throw new Error("NEXT_PUBLIC_SOCKET_URL is not configured.");
  }

  socket = io(socketUrl, {
    transports: ["websocket"],
  });

  return socket;
}
