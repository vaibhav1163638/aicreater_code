import { readFile } from "node:fs/promises";
import type { Express } from "express";
import { PDFParse } from "pdf-parse";
import { createWorker } from "tesseract.js";
import type { SourceMaterial } from "../types/assessment.js";

const OCR_UNREADABLE_MESSAGE =
  "The uploaded image could not be read clearly. Please upload a clearer image with better lighting and readable handwriting.";

/** Minimum Tesseract confidence (0–100) required to accept OCR output. */
const MIN_OCR_CONFIDENCE = 35;

/**
 * Validates whether OCR-extracted text is educationally meaningful.
 * `confidence` is Tesseract's own 0–100 score for the entire page.
 * Returns a string describing the failed check, or null if everything passes.
 */
function ocrFailReason(text: string, confidence: number): string | null {
  // Primary gate: Tesseract's own confidence score
  if (confidence < MIN_OCR_CONFIDENCE) {
    return `low Tesseract confidence (${confidence.toFixed(1)} < ${MIN_OCR_CONFIDENCE})`;
  }

  // Reject if too short to contain educational material
  if (text.length < 40) {
    return "extracted text too short";
  }

  // Reject if more than 30% of characters are non-alphanumeric / non-space symbols
  const nonAlphanumeric = (text.match(/[^a-zA-Z0-9\s.,!?;:()\-'"]/g) ?? []).length;
  if (nonAlphanumeric / text.length > 0.30) {
    return `excessive symbol ratio (${(nonAlphanumeric / text.length * 100).toFixed(1)}%)`;
  }

  // Reject if too many runs of repeated identical characters
  const repeatedSingleChars = (text.match(/(.)\1{3,}/g) ?? []).length;
  if (repeatedSingleChars > 4) {
    return `too many repeated-character runs (${repeatedSingleChars})`;
  }

  // Tokenise into words and check coherence
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 5) {
    return "too few words extracted";
  }

  // Reject if more than 55% of tokens are very short (≤ 2 chars) — indicates broken OCR
  const shortTokens = words.filter((w) => w.length <= 2).length;
  if (shortTokens / words.length > 0.55) {
    return `too many short tokens (${(shortTokens / words.length * 100).toFixed(1)}%)`;
  }

  // Require at least 25% of tokens to be real words (≥ 4 alpha chars)
  const realWords = words.filter((w) => /^[a-zA-Z]{4,}$/.test(w)).length;
  if (realWords / words.length < 0.25) {
    return `too few real words (${(realWords / words.length * 100).toFixed(1)}%)`;
  }

  return null;
}

export async function buildSourceMaterial(
  file: Express.Multer.File | undefined,
): Promise<SourceMaterial | undefined> {
  if (!file) {
    return undefined;
  }

  let extractedText = "";

  if (file.mimetype === "application/pdf") {
    const buffer = await readFile(file.path);
    const parser = new PDFParse({ data: buffer });
    const parsed = await parser.getText();
    extractedText = parsed.text.trim();
    await parser.destroy();
  } else if (file.mimetype.startsWith("image/")) {
    const worker = await createWorker("eng");
    const ret = await worker.recognize(file.path);
    const confidence = ret.data.confidence; // Tesseract 0–100 page-level score
    extractedText = ret.data.text.trim();
    await worker.terminate();

    const failReason = ocrFailReason(extractedText, confidence);
    if (failReason) {
      console.warn(`[OCR] Rejected image "${file.originalname}": ${failReason}`);
      throw new Error(OCR_UNREADABLE_MESSAGE);
    }

    console.info(`[OCR] Accepted image "${file.originalname}" (confidence=${confidence.toFixed(1)})`);
  } else {
    extractedText = (await readFile(file.path, "utf8")).trim();
  }

  return {
    originalName: file.originalname,
    mimeType: file.mimetype,
    fileName: file.filename,
    filePath: file.path,
    extractedText,
  };
}

