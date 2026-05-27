import { Schema, model } from "mongoose";
import { difficultyValues } from "../types/assessment.js";

const questionTypeSchema = new Schema(
  {
    type: { type: String, required: true, trim: true },
    count: { type: Number, required: true, min: 1 },
    marks: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const sourceMaterialSchema = new Schema(
  {
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    extractedText: { type: String },
  },
  { _id: false },
);

const generatedQuestionSchema = new Schema(
  {
    text: { type: String, required: true },
    options: { type: [String], default: [] },
    answer: { type: String, required: true },
    difficulty: { type: String, enum: difficultyValues, required: true },
    marks: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const generatedSectionSchema = new Schema(
  {
    title: { type: String, required: true },
    instruction: { type: String, required: true },
    questions: { type: [generatedQuestionSchema], required: true, default: [] },
  },
  { _id: false },
);

const assignmentSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    dueDate: { type: Date, required: true },
    questionTypes: { type: [questionTypeSchema], required: true, default: [] },
    totalMarks: { type: Number, required: true, min: 1 },
    difficultyPreference: {
      type: String,
      enum: difficultyValues,
      required: true,
    },
    additionalInstructions: { type: String, default: "" },
    classLevel: { type: String, default: null },
    timeAllowed: { type: Number, required: false },
    sourceMaterial: { type: sourceMaterialSchema, required: false },
    status: {
      type: String,
      enum: ["queued", "processing", "completed", "failed"],
      default: "queued",
    },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    generatedPaper: {
      sections: { type: [generatedSectionSchema], default: [] },
    },
    generationError: { type: String, default: null },
  },
  {
    timestamps: true,
  },
);

export const AssignmentModel = model("Assignment", assignmentSchema);
