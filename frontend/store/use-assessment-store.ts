"use client";

import { create } from "zustand";
import type { Assignment, GeneratedPaper } from "@/types/assignment";

interface AssessmentStore {
  loading: boolean;
  assignments: Assignment[];
  currentAssignment: Assignment | null;
  generationProgress: number;
  generatedPaper: GeneratedPaper | null;
  socketConnected: boolean;
  setLoading: (loading: boolean) => void;
  setAssignments: (assignments: Assignment[]) => void;
  setCurrentAssignment: (assignment: Assignment | null) => void;
  upsertAssignment: (assignment: Assignment) => void;
  setGenerationProgress: (progress: number) => void;
  setGeneratedPaper: (paper: GeneratedPaper | null) => void;
  setSocketConnected: (connected: boolean) => void;
}

export const useAssessmentStore = create<AssessmentStore>((set) => ({
  loading: false,
  assignments: [],
  currentAssignment: null,
  generationProgress: 0,
  generatedPaper: null,
  socketConnected: false,
  setLoading: (loading) => set({ loading }),
  setAssignments: (assignments) => set({ assignments }),
  setCurrentAssignment: (currentAssignment) =>
    set({
      currentAssignment,
      generatedPaper: currentAssignment?.generatedPaper ?? null,
      generationProgress: currentAssignment?.progress ?? 0,
    }),
  upsertAssignment: (assignment) =>
    set((state) => {
      const found = state.assignments.find((item) => item._id === assignment._id);
      const assignments = found
        ? state.assignments.map((item) =>
            item._id === assignment._id ? assignment : item,
          )
        : [assignment, ...state.assignments];

      return {
        assignments,
        currentAssignment:
          state.currentAssignment?._id === assignment._id
            ? assignment
            : state.currentAssignment,
      };
    }),
  setGenerationProgress: (generationProgress) => set({ generationProgress }),
  setGeneratedPaper: (generatedPaper) => set({ generatedPaper }),
  setSocketConnected: (socketConnected) => set({ socketConnected }),
}));
