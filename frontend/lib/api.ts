"use client";

import type { Assignment, CreateAssignmentInput } from "@/types/assignment";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getApiUrl() {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  return API_URL;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { message?: string }
      | null;
    throw new Error(payload?.message || "Request failed.");
  }

  return (await response.json()) as T;
}

export async function fetchAssignments() {
  return handleResponse<{ assignments: Assignment[] }>(
    await fetch(`${getApiUrl()}/assignments`, {
      cache: "no-store",
    }),
  );
}

export async function fetchAssignment(id: string) {
  return handleResponse<{ assignment: Assignment }>(
    await fetch(`${getApiUrl()}/assignments/${id}`, {
      cache: "no-store",
    }),
  );
}

export async function createAssignment(input: CreateAssignmentInput) {
  const formData = new FormData();
  formData.append("title", input.title);
  formData.append("dueDate", input.dueDate);
  formData.append("totalMarks", String(input.totalMarks));
  formData.append("difficultyPreference", input.difficultyPreference);
  formData.append("additionalInstructions", input.additionalInstructions || "");
  if (input.classLevel) {
    formData.append("classLevel", input.classLevel);
  }
  formData.append("questionTypes", JSON.stringify(input.questionTypes));

  if (input.timeAllowed !== undefined && input.timeAllowed !== null) {
    formData.append("timeAllowed", String(input.timeAllowed));
  }

  if (input.material instanceof File) {
    formData.append("material", input.material);
  }

  return handleResponse<{ assignment: Assignment; message: string }>(
    await fetch(`${getApiUrl()}/assignments`, {
      method: "POST",
      body: formData,
    }),
  );
}

export async function deleteAssignment(id: string) {
  return handleResponse<{ message: string }>(
    await fetch(`${getApiUrl()}/assignments/${id}`, {
      method: "DELETE",
    }),
  );
}
