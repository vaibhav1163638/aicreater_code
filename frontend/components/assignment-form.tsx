"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { type Resolver, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Minus, Paperclip, Plus, UploadCloud } from "lucide-react";
import { z } from "zod";
import { createAssignment } from "@/lib/api";
import { useAssessmentStore } from "@/store/use-assessment-store";
import type { Difficulty } from "@/types/assignment";

const formSchema = z.object({
  title: z.string().trim().min(1, "Assignment title is required"),
  classLevel: z.string().trim().optional(),
  dueDate: z
    .string()
    .min(1, "Due date is required")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid due date"),
  timeAllowed: z.coerce.number().int().min(1).optional(),
  difficultyPreference: z.enum(["easy", "medium", "hard"]),
  additionalInstructions: z.string().trim().optional(),
  questionTypes: z
    .array(
      z.object({
        type: z.string().trim().min(1, "Question type is required"),
        count: z.number().min(1, "Minimum 1 question"),
        marks: z.number().min(1, "Minimum 1 mark"),
      }),
    )
    .min(1, "Add at least one question type"),
  material: z.instanceof(File).nullable().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const defaultQuestionTypes = [
  { type: "Multiple Choice Questions", count: 4, marks: 1 },
  { type: "Short Questions", count: 3, marks: 2 },
  { type: "Diagram/Graph-Based Questions", count: 5, marks: 5 },
  { type: "Numerical Problems", count: 5, marks: 5 },
];

const difficultyOptions: Difficulty[] = ["easy", "medium", "hard"];

export function AssignmentForm() {
  const router = useRouter();
  const { setLoading } = useAssessmentStore();
  const [fileName, setFileName] = useState<string>("");
  const [submissionError, setSubmissionError] = useState<string>("");

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema) as Resolver<FormValues>,
    defaultValues: {
      title: "",
      classLevel: "",
      dueDate: "",
      // optional timeAllowed, undefined by default
      difficultyPreference: "medium",
      additionalInstructions: "",
      material: null,
      questionTypes: defaultQuestionTypes,
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: "questionTypes",
  });

  const totals = useMemo(() => {
    const totalQuestions = fields.reduce((sum, item) => sum + item.count, 0);
    const totalMarks = fields.reduce((sum, item) => sum + item.count * item.marks, 0);

    return { totalQuestions, totalMarks };
  }, [fields]);

  const onSubmit = handleSubmit(async (values) => {
    setLoading(true);
    setSubmissionError("");

    try {
      const response = await createAssignment({
        title: values.title,
        dueDate: values.dueDate,
        timeAllowed: values.timeAllowed,
        difficultyPreference: values.difficultyPreference,
        additionalInstructions: values.additionalInstructions,
        classLevel: values.classLevel,
        questionTypes: values.questionTypes,
        totalMarks: totals.totalMarks,
        material: values.material,
      });

      router.push(`/assignments/${response.assignment._id}`);
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Unable to create assignment. Please try again.";
      setSubmissionError(msg);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setLoading(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="rounded-[32px] border border-black/5 bg-white px-4 py-5 shadow-[0_22px_44px_rgba(15,23,42,0.05)] sm:px-8 sm:py-8">
        <div className="mx-auto max-w-[820px]">
          <div className="mb-6">
            <h2 className="text-[32px] font-bold tracking-[-0.05em] text-[#292929]">
              Create Assignment
            </h2>
            <p className="text-sm text-[#989898]">
              Set up a new assignment for your students
            </p>
          </div>

          <div className="mb-8 h-2 w-full rounded-full bg-[#efefef]">
            <div className="h-full w-[48%] rounded-full bg-[#191919]" />
          </div>

          <div className="rounded-[32px] border border-[#ededed] bg-[#fbfbfb] p-5 sm:p-8">
            <div className="mb-6">
              <h3 className="text-[28px] font-bold tracking-[-0.04em] text-[#2a2a2a]">
                Assignment Details
              </h3>
              <p className="text-sm text-[#a0a0a0]">
                Basic information about your assignment
              </p>
            </div>

            {submissionError ? (
              <div className="mb-6 rounded-[20px] border border-[#fecaca] bg-[#fff1f2] px-4 py-3 text-sm text-[#b42318]">
                {submissionError}
              </div>
            ) : null}

            <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#2d2d2d]">
                  Assignment Title/Topic
                </span>
                <input
                  {...register("title")}
                  placeholder="e.g. Quiz on Electricity"
                  className="h-14 w-full rounded-[20px] border border-[#ebebeb] bg-white px-5 text-sm text-[#232323] outline-none placeholder:text-[#afafaf]"
                />
                {errors.title ? (
                  <span className="mt-2 block text-sm text-[#dc2626]">
                    {errors.title.message}
                  </span>
                ) : null}
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#2d2d2d]">
                  Class/Grade (Optional)
                </span>
                <input
                  {...register("classLevel")}
                  placeholder="e.g. 5th, Grade 10"
                  className="h-14 w-full rounded-[20px] border border-[#ebebeb] bg-white px-5 text-sm text-[#232323] outline-none placeholder:text-[#afafaf]"
                />
                {errors.classLevel ? (
                  <span className="mt-2 block text-sm text-[#dc2626]">
                    {errors.classLevel.message}
                  </span>
                ) : null}
              </label>

              {/* Time Allowed input */}
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#2d2d2d]">
                  Time Allowed (minutes)
                </span>
                <input
                  type="number"
                  {...register("timeAllowed")}
                  placeholder="e.g. 90"
                  className="h-14 w-full rounded-[20px] border border-[#ebebeb] bg-white px-5 text-sm text-[#232323] outline-none placeholder:text-[#afafaf]"
                />
                {errors.timeAllowed ? (
                  <span className="mt-2 block text-sm text-[#dc2626]">
                    {errors.timeAllowed.message}
                  </span>
                ) : null}
              </label>
            </div>

            <div className="mb-6 rounded-[24px] border border-dashed border-[#d9d9d9] bg-white px-6 py-10 text-center">
              <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-[#f5f5f5] text-[#2e2e2e]">
                <UploadCloud className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-[#2f2f2f]">
                Choose a file or drag & drop it here
              </p>
              <p className="mt-1 text-xs text-[#b0b0b0]">PDF, TXT, JPEG, PNG, WEBP up to 10MB</p>
              <label className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-[#f4f4f4] px-5 text-sm font-medium text-[#303030]">
                Browse Files
                <input
                  type="file"
                  accept=".pdf,.txt,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    setValue("material", file, { shouldValidate: true });
                    setFileName(file?.name ?? "");
                  }}
                />
              </label>
              <p className="mt-3 flex items-center justify-center gap-2 text-xs text-[#929292]">
                <Paperclip className="h-3.5 w-3.5" />
                {fileName || "Upload source material for better output"}
              </p>
            </div>

            <div className="mb-6 grid gap-5 sm:grid-cols-2">
              <label>
                <span className="mb-2 block text-sm font-semibold text-[#2d2d2d]">
                  Due Date
                </span>
                <div className="flex h-14 items-center gap-3 rounded-[20px] border border-[#ebebeb] bg-white px-4">
                  <input
                    {...register("dueDate")}
                    type="date"
                    className="w-full bg-transparent text-sm text-[#2f2f2f] outline-none"
                  />
                  <CalendarDays className="h-4 w-4 text-[#8f8f8f]" />
                </div>
                {errors.dueDate ? (
                  <span className="mt-2 block text-sm text-[#dc2626]">
                    {errors.dueDate.message}
                  </span>
                ) : null}
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold text-[#2d2d2d]">
                  Difficulty Preference
                </span>
                <select
                  {...register("difficultyPreference")}
                  className="h-14 w-full rounded-[20px] border border-[#ebebeb] bg-white px-4 text-sm capitalize text-[#2f2f2f] outline-none"
                >
                  {difficultyOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-[1fr_110px_110px] gap-3 px-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#8f8f8f]">
                <span>Question Type</span>
                <span className="text-center">No. of Questions</span>
                <span className="text-center">Marks</span>
              </div>

              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid items-center gap-3 rounded-[24px] bg-white p-3 shadow-[0_12px_24px_rgba(15,23,42,0.04)] sm:grid-cols-[1fr_110px_110px_26px]"
                >
                  <input
                    {...register(`questionTypes.${index}.type`)}
                    className="h-12 rounded-[18px] border border-[#ededed] px-4 text-sm text-[#2b2b2b] outline-none"
                  />
                  <div className="flex h-12 items-center justify-between rounded-[18px] border border-[#ededed] px-3">
                    <button
                      type="button"
                      onClick={() =>
                        update(index, {
                          ...field,
                          count: Math.max(1, field.count - 1),
                        })
                      }
                      className="grid h-7 w-7 place-items-center rounded-full bg-[#f3f3f3]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-sm font-semibold">{field.count}</span>
                    <button
                      type="button"
                      onClick={() =>
                        update(index, {
                          ...field,
                          count: field.count + 1,
                        })
                      }
                      className="grid h-7 w-7 place-items-center rounded-full bg-[#f3f3f3]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex h-12 items-center justify-between rounded-[18px] border border-[#ededed] px-3">
                    <button
                      type="button"
                      onClick={() =>
                        update(index, {
                          ...field,
                          marks: Math.max(1, field.marks - 1),
                        })
                      }
                      className="grid h-7 w-7 place-items-center rounded-full bg-[#f3f3f3]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-sm font-semibold">{field.marks}</span>
                    <button
                      type="button"
                      onClick={() =>
                        update(index, {
                          ...field,
                          marks: field.marks + 1,
                        })
                      }
                      className="grid h-7 w-7 place-items-center rounded-full bg-[#f3f3f3]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="hidden text-[#a8a8a8] sm:block"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            {errors.questionTypes ? (
              <span className="mt-2 block text-sm text-[#dc2626]">
                {errors.questionTypes.message?.toString()}
              </span>
            ) : null}

            <button
              type="button"
              onClick={() => append({ type: "Long Answer Questions", count: 1, marks: 5 })}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#2b2b2b]"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#191919] text-white">
                <Plus className="h-4 w-4" />
              </span>
              Add Question Type
            </button>

            <div className="mt-6 space-y-1 text-right text-sm font-medium text-[#5b5b5b]">
              <p>Total Questions: {totals.totalQuestions}</p>
              <p>Total Marks: {totals.totalMarks}</p>
            </div>

            <label className="mt-6 block">
              <span className="mb-2 block text-sm font-semibold text-[#2d2d2d]">
                Additional Information (For better output)
              </span>
              <textarea
                {...register("additionalInstructions")}
                rows={5}
                placeholder="e.g. Generate a question paper for a 3 hour exam duration..."
                className="w-full rounded-[24px] border border-dashed border-[#dddddd] bg-white px-5 py-4 text-sm text-[#2b2b2b] outline-none placeholder:text-[#b5b5b5]"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.push("/assignments")}
          className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#2d2d2d] shadow-[0_12px_24px_rgba(15,23,42,0.05)]"
        >
          Previous
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 items-center justify-center rounded-full bg-[#161616] px-8 text-sm font-semibold text-white disabled:opacity-60"
        >
          {isSubmitting ? "Creating..." : "Next"}
        </button>
      </div>
    </form>
  );
}
