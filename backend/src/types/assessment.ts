export const difficultyValues = ["easy", "medium", "hard"] as const;

export type Difficulty = (typeof difficultyValues)[number];

export interface AssignmentQuestionTypeInput {
  type: string;
  count: number;
  marks: number;
}

export interface SourceMaterial {
  originalName: string;
  mimeType: string;
  fileName: string;
  filePath: string;
  extractedText?: string;
}

export interface AssessmentQuestion {
  text: string;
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

export interface AssignmentPayload {
  title: string;
  dueDate: string;
  questionTypes: AssignmentQuestionTypeInput[];
  totalMarks: number;
  difficultyPreference: Difficulty;
  additionalInstructions?: string | undefined;
  classLevel?: string | undefined;
  timeAllowed?: number | undefined;
}
