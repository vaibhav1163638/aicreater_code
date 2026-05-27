export type Difficulty = "easy" | "medium" | "hard";

export interface QuestionTypeInput {
  type: string;
  count: number;
  marks: number;
}

export interface AssessmentQuestion {
  text: string;
  options?: string[];
  answer: string;
  difficulty: Difficulty;
  marks: number;
}

export interface AssessmentSection {
  title: string;
  instruction: string;
  questions: AssessmentQuestion[];
}

export interface GeneratedPaper {
  sections: AssessmentSection[];
}

export interface SourceMaterial {
  originalName: string;
  mimeType: string;
  fileName: string;
  filePath: string;
  extractedText?: string;
}

export interface Assignment {
  _id: string;
  title: string;
  dueDate: string;
  questionTypes: QuestionTypeInput[];
  totalMarks: number;
  difficultyPreference: Difficulty;
  additionalInstructions?: string;
  classLevel?: string;
  timeAllowed?: number;
  sourceMaterial?: SourceMaterial;
  status: "queued" | "processing" | "completed" | "failed";
  progress: number;
  generatedPaper?: GeneratedPaper;
  generationError?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssignmentInput {
  title: string;
  dueDate: string;
  questionTypes: QuestionTypeInput[];
  totalMarks: number;
  difficultyPreference: Difficulty;
  additionalInstructions?: string;
  classLevel?: string;
  timeAllowed?: number;
  material?: File | null;
}
