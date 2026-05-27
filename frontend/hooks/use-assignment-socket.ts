"use client";

import { useEffect } from "react";
import { getSocket } from "@/lib/socket";
import { fetchAssignment } from "@/lib/api";
import { useAssessmentStore } from "@/store/use-assessment-store";
import type { GeneratedPaper } from "@/types/assignment";

interface GenerationPayload {
  assignmentId: string;
  progress?: number;
  status?: string;
  generatedPaper?: GeneratedPaper;
}

export function useAssignmentSocket(assignmentId?: string) {
  const {
    setSocketConnected,
    setGenerationProgress,
    setGeneratedPaper,
    setCurrentAssignment,
  } = useAssessmentStore();

  useEffect(() => {
    const socket = getSocket();

    const handleConnect = () => setSocketConnected(true);
    const handleDisconnect = () => setSocketConnected(false);
    const handleProgress = (payload: GenerationPayload) => {
      if (payload.assignmentId !== assignmentId) {
        return;
      }

      setGenerationProgress(payload.progress ?? 0);
    };
    const handleComplete = async (payload: GenerationPayload) => {
      if (payload.assignmentId !== assignmentId) {
        return;
      }

      setGenerationProgress(payload.progress ?? 100);
      setGeneratedPaper(payload.generatedPaper ?? null);

      const latest = await fetchAssignment(payload.assignmentId);
      setCurrentAssignment(latest.assignment);
    };
    const handleFailed = async (payload: GenerationPayload) => {
      if (payload.assignmentId !== assignmentId) {
        return;
      }

      const latest = await fetchAssignment(payload.assignmentId);
      setCurrentAssignment(latest.assignment);
      setGenerationProgress(payload.progress ?? 100);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("generation-started", handleProgress);
    socket.on("generation-progress", handleProgress);
    socket.on("generation-complete", handleComplete);
    socket.on("generation-failed", handleFailed);

    if (assignmentId) {
      socket.emit("join-assignment", assignmentId);
    }

    return () => {
      if (assignmentId) {
        socket.emit("leave-assignment", assignmentId);
      }

      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("generation-started", handleProgress);
      socket.off("generation-progress", handleProgress);
      socket.off("generation-complete", handleComplete);
      socket.off("generation-failed", handleFailed);
    };
  }, [
    assignmentId,
    setCurrentAssignment,
    setGeneratedPaper,
    setGenerationProgress,
    setSocketConnected,
  ]);
}
