import { z } from "zod";
import { difficultyValues } from "../types/assessment.js";

export const questionTypeSchema = z.object({
  type: z.string().trim().min(1, "Question type is required"),
  count: z.coerce.number().int().min(1, "Number of questions must be at least 1"),
  marks: z.coerce.number().int().min(1, "Marks must be at least 1"),
});

export const createAssignmentSchema = z.object({
  title: z.string().trim().min(1, "Assignment title is required"),
  dueDate: z
    .string()
    .trim()
    .min(1, "Due date is required")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Due date must be valid"),
  questionTypes: z
    .array(questionTypeSchema)
    .min(1, "At least one question type is required"),
  totalMarks: z.coerce.number().int().min(1, "Total marks must be at least 1"),
  difficultyPreference: z.enum(difficultyValues),
  additionalInstructions: z.string().trim().optional().default(""),
  timeAllowed: z.coerce.number().int().min(1).optional(),

  classLevel: z.string().trim().optional(),
});

export const generatedPaperSchema = z.object({
  sections: z
    .array(
      z.object({
        title: z.string().min(1),
        instruction: z.string().min(1),
        questions: z
          .array(
            z.object({
              text: z.string().min(1),
              options: z.array(z.string()).optional(),
              answer: z.string().min(1),
              difficulty: z.enum(difficultyValues),
              marks: z.number().int().min(1),
            }),
          )
          .min(1),
      }),
    )
    .min(1),
});

export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>;
export type GeneratedPaperInput = z.infer<typeof generatedPaperSchema>;
