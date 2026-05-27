import { env } from "../config/env.js";
import type { GeneratedPaper } from "../types/assessment.js";
import { generatedPaperSchema } from "../validators/assignment.js";

interface GenerationPromptArgs {
  title: string;
  dueDate: string;
  difficultyPreference: string;
  totalMarks: number;
  questionTypes: Array<{ type: string; count: number; marks: number }>;
  additionalInstructions: string;
  classLevel?: string | null;
  sourceMaterialText?: string | null;
}

function createPrompt(input: GenerationPromptArgs) {
  const questionTypeLines = input.questionTypes
    .map(
      (item, index) =>
        `${index + 1}. ${item.type} | questions: ${item.count} | marks per question: ${item.marks}`,
    )
    .join("\n");

  return `
You are generating a teacher-ready school assessment.
Return ONLY valid JSON with no markdown, no prose, and no code fences.

Required JSON schema:
{
  "sections": [
    {
      "title": "Section A",
      "instruction": "Attempt all questions",
      "questions": [
        {
          "text": "Question text",
          "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"], // ONLY include this field for multiple-choice questions
          "answer": "Teacher answer",
          "difficulty": "easy" | "medium" | "hard",
          "marks": 2
        }
      ]
    }
  ]
}

Assignment title: ${input.title}
Class/Grade: ${input.classLevel || "Not specified"}
Due date: ${input.dueDate}
Difficulty preference: ${input.difficultyPreference}
Total marks target: ${input.totalMarks}
Question types:
${questionTypeLines}

Additional instructions:
${input.additionalInstructions || "None"}

Source material:
${input.sourceMaterialText?.trim() || "None provided"}

Rules:
- Produce teacher-quality questions and concise teacher answers.
- Match the requested marks distribution as closely as possible.
- Group related questions into logical sections.
- Every question must include an answer.
- Every question must include a valid difficulty.
- For multiple choice questions, you MUST put the choices in the "options" array. The "answer" field should ONLY contain the correct option (e.g. "C. Option 3").
- Return ONLY valid JSON.
  `.trim();
}

/**
 * Strips markdown code fences the model sometimes wraps around its output,
 * then isolates the outermost JSON object.
 */
function extractJson(content: string): string {
  // Remove ```json ... ``` or ``` ... ``` fences
  const stripped = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "").trim();

  if (stripped.startsWith("{")) {
    return stripped;
  }

  const match = stripped.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error("OpenRouter response did not contain valid JSON.");
  }

  return match[0];
}

/**
 * Fixes invalid escape sequences that LLMs commonly emit in question text
 * (e.g. \s, \p, \(, \= in math/physics questions).
 * JSON only allows: \" \\ \/ \b \f \n \r \t \uXXXX
 * Any other \X is replaced with just X.
 */
function sanitizeJson(raw: string): string {
  return raw.replace(/\\([^"\\\/bfnrtu\s])/g, "$1");
}

export async function generateAssessmentJson(
  input: GenerationPromptArgs,
): Promise<GeneratedPaper> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": env.CLIENT_URL,
      "X-Title": "AI Assessment Creator",
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b:free",
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content:
            "You are a strict JSON generator for academic assessments. Return only valid JSON.",
        },
        {
          role: "user",
          content: createPrompt(input),
        },
      ],
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`OpenRouter request failed: ${message}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("OpenRouter returned an empty response.");
  }

  try {
    const parsed = JSON.parse(sanitizeJson(extractJson(content)));
    return generatedPaperSchema.parse(parsed);
  } catch (err) {
    const preview = content.slice(0, 300);
    throw new Error(
      `Failed to parse AI response as JSON: ${err instanceof Error ? err.message : String(err)}\nResponse preview: ${preview}`,
    );
  }
}
