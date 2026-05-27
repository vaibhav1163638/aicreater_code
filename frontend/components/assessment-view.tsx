"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  LoaderCircle,
  Sparkles,
} from "lucide-react";
import { fetchAssignment } from "@/lib/api";
import { useAssessmentStore } from "@/store/use-assessment-store";
import { useAssignmentSocket } from "@/hooks/use-assignment-socket";
import { cn } from "@/utils/cn";

const difficultyClassMap = {
  easy: "bg-[#eaf8ef] text-[#297748]",
  medium: "bg-[#fff5de] text-[#946200]",
  hard: "bg-[#ffebeb] text-[#b43d3d]",
} as const;

export function AssessmentView({ assignmentId }: { assignmentId: string }) {
  const {
    currentAssignment,
    generationProgress,
    generatedPaper,
    socketConnected,
    setCurrentAssignment,
  } = useAssessmentStore();
  const [showAnswers, setShowAnswers] = useState(true);
  const [error, setError] = useState<string>("");

  useAssignmentSocket(assignmentId);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const data = await fetchAssignment(assignmentId);
        if (mounted) {
          setCurrentAssignment(data.assignment);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load assignment.");
        }
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [assignmentId, setCurrentAssignment]);

  const paper = generatedPaper ?? currentAssignment?.generatedPaper;
  const isProcessing =
    currentAssignment?.status === "queued" || currentAssignment?.status === "processing";

  const totalQuestions = useMemo(
    () => paper?.sections.reduce((sum, section) => sum + section.questions.length, 0) ?? 0,
    [paper],
  );

  if (error) {
    return (
      <div className="rounded-[28px] bg-white p-8 shadow-[0_22px_44px_rgba(15,23,42,0.05)]">
        <p className="text-sm text-[#dc2626]">{error}</p>
      </div>
    );
  }

  if (!currentAssignment) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-[28px] bg-white">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#191919]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-[28px] bg-[#1e1e1f] p-5 text-white shadow-[0_24px_48px_rgba(15,23,42,0.18)] print:hidden">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-[760px]">
            <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/75">
              <Sparkles className="h-3.5 w-3.5" />
              AI Assessment Creator
            </p>
            <h1 className="text-[22px] font-semibold leading-8 tracking-[-0.03em] text-white sm:text-[26px]">
              Certainly, Lakshya! Here are customized questions and answers for{" "}
              {currentAssignment.title} based on your requested structure.
            </h1>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#1d1d1d]"
            >
              <Download className="h-4 w-4" />
              Download as PDF
            </button>
            <button
              type="button"
              onClick={() => setShowAnswers((value) => !value)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white"
            >
              {showAnswers ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
              {showAnswers ? "Hide Answers" : "Show Answers"}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-white/70">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#7ae89d]" />
            Socket {socketConnected ? "connected" : "connecting"}
          </span>
          <span>Status: {currentAssignment.status}</span>
          <span>
            Progress: {generationProgress || currentAssignment.progress}%
          </span>
        </div>
      </section>

      {isProcessing ? (
        <section className="rounded-[32px] bg-white p-8 shadow-[0_22px_44px_rgba(15,23,42,0.05)] print:hidden">
          <div className="mx-auto max-w-[720px] text-center">
            <LoaderCircle className="mx-auto h-12 w-12 animate-spin text-[#191919]" />
            <h2 className="mt-5 text-[34px] font-bold tracking-[-0.05em] text-[#252525]">
              Generating your assessment
            </h2>
            <p className="mt-3 text-[15px] leading-7 text-[#8a8a8a]">
              Question paper is being structured, building answer keys...
            </p>

            <div className="mt-8 overflow-hidden rounded-full bg-[#efefef]">
              <div
                className="h-4 rounded-full bg-[#191919] transition-all duration-500"
                style={{
                  width: `${generationProgress || currentAssignment.progress}%`,
                }}
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#303030]">
              {generationProgress || currentAssignment.progress}% complete
            </p>
          </div>
        </section>
      ) : null}

      {currentAssignment.status === "failed" ? (
        <section className="rounded-[28px] bg-white p-8 shadow-[0_22px_44px_rgba(15,23,42,0.05)]">
          <p className="text-sm text-[#dc2626]">
            {currentAssignment.generationError ||
              "Assessment generation failed."}
          </p>
        </section>
      ) : null}

      {paper ? (
        <section className="rounded-[32px] bg-white p-5 shadow-[0_22px_44px_rgba(15,23,42,0.05)] sm:p-8 print:bg-transparent print:p-0 print:shadow-none">
          <div className="mx-auto max-w-[860px] rounded-[8px] border border-[#d8d8d8] bg-white px-5 py-8 text-[#242424] shadow-[0_20px_40px_rgba(15,23,42,0.08)] sm:px-10 print:border-none print:p-0 print:shadow-none">
            <div className="text-center">
              <h2 className="text-[36px] font-bold tracking-[-0.05em]">
                Delhi Public School, Sector-4, Bokaro
              </h2>
              <p className="mt-1 text-xl font-semibold">
                Subject: {currentAssignment.title}
              </p>
              {currentAssignment.classLevel ? (
                <p className="mt-1 text-lg">
                  Class: {currentAssignment.classLevel}
                </p>
              ) : null}
            </div>

            <div className="mt-10 flex flex-wrap justify-between gap-4 text-sm">
              {currentAssignment.timeAllowed ? (
                <p>Time Allowed: {currentAssignment.timeAllowed} minutes</p>
              ) : null}
              <p>Maximum Marks: {currentAssignment.totalMarks}</p>
            </div>
            <p className="mt-4 text-sm">
              All questions are compulsory unless stated otherwise.
            </p>

            <div className="mt-8 space-y-1 text-sm">
              <p>Name: ____________________</p>
              <p>Roll Number: ____________________</p>
              <p>Section: ____________________</p>
            </div>

            {paper.sections.map((section, sectionIndex) => (
              <div key={section.title} className="mt-12">
                <h3 className="text-center text-[30px] font-semibold tracking-[-0.04em]">
                  {section.title ||
                    `Section ${String.fromCharCode(65 + sectionIndex)}`}
                </h3>
                <p className="mt-3 text-lg font-medium">
                  {section.instruction}
                </p>

                <div className="mt-6 space-y-5">
                  {section.questions.map((question, questionIndex) => (
                    <div
                      key={`${section.title}-${questionIndex}`}
                      className="text-sm leading-7"
                    >
                      <div className="flex flex-wrap items-start gap-3">
                        <div className="min-w-0 flex-1">
                          <p>
                            {questionIndex + 1}. {question.text}
                          </p>
                          {question.options && question.options.length > 0 ? (
                            <div className="mt-3 space-y-1.5 pl-4 text-sm text-[#3d3d3d]">
                              {question.options.map((option, idx) => (
                                <p key={idx}>{option}</p>
                              ))}
                            </div>
                          ) : null}
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold capitalize",
                            difficultyClassMap[question.difficulty],
                          )}
                        >
                          {question.difficulty}
                        </span>
                        <span className="rounded-full bg-[#f0f0f0] px-3 py-1 text-xs font-semibold text-[#4a4a4a]">
                          {question.marks} Marks
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#ebebeb] pt-6 text-sm text-[#727272]">
              <p>End Of Question Paper</p>
              <p>{totalQuestions} questions total</p>
            </div>
          </div>
        </section>
      ) : null}

      {paper && showAnswers ? (
        <section className="rounded-[28px] bg-white p-6 shadow-[0_22px_44px_rgba(15,23,42,0.05)] print:mt-10 print:bg-transparent print:p-0 print:shadow-none print:break-before-page">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-[28px] font-bold tracking-[-0.04em] text-[#222]">
                Teacher Answer Key
              </h3>
              <p className="text-sm text-[#8b8b8b]">
                Clean answer-only view for review or sharing
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                const lines = paper.sections.flatMap((section) =>
                  section.questions.map(
                    (question, index) =>
                      `${section.title} - Q${index + 1}: ${question.answer}`,
                  ),
                );
                await navigator.clipboard.writeText(lines.join("\n"));
              }}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#191919] px-5 text-sm font-semibold text-white print:hidden"
            >
              <Copy className="h-4 w-4" />
              Copy Answers
            </button>
          </div>

          <div className="space-y-4">
            {paper.sections.map((section) => (
              <div
                key={`${section.title}-answers`}
                className="rounded-[22px] bg-[#fafafa] p-5 print:bg-transparent print:px-0"
              >
                <h4 className="text-lg font-semibold text-[#1f1f1f]">
                  {section.title}
                </h4>
                <div className="mt-3 space-y-3 text-sm leading-6 text-[#555]">
                  {section.questions.map((question, questionIndex) => (
                    <p key={`${section.title}-answer-${questionIndex}`}>
                      <span className="font-semibold text-[#1f1f1f]">
                        {questionIndex + 1}.
                      </span>{" "}
                      {question.answer}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
