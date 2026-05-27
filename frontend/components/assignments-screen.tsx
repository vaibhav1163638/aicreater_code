"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  Filter,
  MoreVertical,
  Plus,
  Search,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { fetchAssignments, deleteAssignment } from "@/lib/api";
import type { Assignment } from "@/types/assignment";
import { useAssessmentStore } from "@/store/use-assessment-store";
import Image from "next/image";

function AssignmentCard({
  assignment,
  onDelete,
}: {
  assignment: Assignment;
  onDelete: () => void;
}) {
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  return (
    <div
      onClick={() => router.push(`/assignments/${assignment._id}`)}
      className="relative cursor-pointer rounded-[26px] border border-[#ececec] bg-[#fbfbfb] p-5 shadow-[0_18px_32px_rgba(15,23,42,0.04)] transition hover:border-[#dadada]"
    >
      <div className="mb-8 flex items-start justify-between gap-3">
        <h3 className="text-[30px] font-bold tracking-[-0.05em] text-[#282828] line-clamp-2">
          {assignment.title}
        </h3>
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-[#ececec]"
          >
            <MoreVertical className="h-5 w-5 text-[#969696]" />
          </button>

          {showMenu ? (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(false);
                }}
              />
              <div className="absolute right-0 top-full z-20 mt-2 w-44 rounded-[16px] border border-[#ececec] bg-white p-2 shadow-lg">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    router.push(`/assignments/${assignment._id}`);
                  }}
                  className="w-full rounded-xl px-4 py-2 text-left text-sm font-medium text-[#2d2d2d] transition hover:bg-[#f8f8f8]"
                >
                  View Assignment
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    setShowDeleteModal(true);
                  }}
                  className="mt-1 w-full rounded-xl px-4 py-2 text-left text-sm font-medium text-[#dc2626] transition hover:bg-[#fff1f2]"
                >
                  Delete
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#8a8a8a]">
        <p>
          <span className="font-semibold text-[#222]">Assigned on:</span>{" "}
          {format(new Date(assignment.createdAt), "dd-MM-yyyy")}
        </p>
        <p>
          <span className="font-semibold text-[#222]">Due:</span>{" "}
          {format(new Date(assignment.dueDate), "dd-MM-yyyy")}
        </p>
      </div>

      {showDeleteModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-full max-w-sm rounded-[32px] bg-white p-8 shadow-[0_32px_64px_rgba(0,0,0,0.15)] animate-in fade-in zoom-in-95">
            <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-[#fff1f2] text-[#dc2626]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-center text-xl font-bold tracking-tight text-[#222]">
              Delete Assignment?
            </h3>
            <p className="mb-8 text-center text-[15px] leading-relaxed text-[#7a7a7a]">
              Are you sure you want to delete{" "}
              <strong className="text-[#222] font-semibold">
                "{assignment.title}"
              </strong>
              ? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setShowDeleteModal(false)}
                className="h-12 w-full rounded-full bg-[#f4f4f4] font-semibold text-[#2d2d2d] transition hover:bg-[#eaeaea] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={async () => {
                  setIsDeleting(true);
                  try {
                    await deleteAssignment(assignment._id);
                    onDelete();
                    router.refresh();
                  } catch (error) {
                    setIsDeleting(false);
                    setShowDeleteModal(false);
                    alert("Failed to delete assignment. Please try again.");
                  }
                }}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#dc2626] font-semibold text-white transition hover:bg-[#b91c1c] disabled:opacity-80"
              >
                {isDeleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : null}
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AssignmentsScreen() {
  const { assignments, loading, setAssignments, setLoading } =
    useAssessmentStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchAssignments();
        if (mounted) {
          setAssignments(data.assignments);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [setAssignments, setLoading]);

  const filteredAssignments = useMemo(() => {
    return assignments.filter((assignment) =>
      assignment.title.toLowerCase().includes(query.toLowerCase()),
    );
  }, [assignments, query]);

  if (!loading && assignments.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-[28px] border border-black/5 bg-[#f8f8f8] px-6 py-10 shadow-[0_22px_44px_rgba(15,23,42,0.05)] sm:px-10 sm:py-16">
        <div className="mx-auto flex flex-col items-center text-center max-w-[280px] md:max-w-[486px]">
          <div className="relative mb-8 grid h-[300px] w-[300px] place-items-center">
            {/* <div className="absolute left-1/2 top-1/2 h-[108px] w-[82px] -translate-x-1/2 -translate-y-1/2 rounded-[22px] border border-[#e6e2ea] bg-white shadow-[0_20px_30px_rgba(58,60,88,0.06)]" />
            <div className="absolute left-[72px] top-[74px] h-[54px] w-[54px] rounded-full border-[6px] border-[#d8cae9]" />
            <div className="absolute left-[82px] top-[88px] h-8 w-8 rotate-45 rounded-[6px]">
              <span className="absolute left-1/2 top-1/2 h-1 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff5252]" />
              <span className="absolute left-1/2 top-1/2 h-9 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff5252]" />
            </div>
            <div className="absolute left-[70px] top-[60px] h-2 w-9 rounded-full bg-[#0b1a25]" /> */}
            <Image
              src="/Illustrations.png"
              alt="Logo"
              width={300}
              height={300}
              className="h-[220px] w-[220px] md:h-[300px] md:w-[300px]"
            />
          </div>
          <h2 className="text-[28px] font-bold tracking-[-0.04em] text-[#2a2a2a]">
            No assignments yet
          </h2>
          <p className="mt-3 text-[15px] leading-6 text-[#8b8b8b]">
            Create your first assignment to start collecting and grading student
            submissions. You can set up rubrics, define marking criteria, and
            let AI assist with grading.
          </p>
          <Link
            href="/assignments/new"
            className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#181818] px-6 text-sm font-semibold text-white transition hover:translate-y-[-1px]"
          >
            <Plus className="h-4 w-4 text-white" />
            <span className="text-white">Create Your First Assignment</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="bg-[#f3f3f3] rounded-[28px] border border-black/5 px-4 py-4 shadow-[0_22px_44px_rgba(15,23,42,0.05)] sm:px-6">
        <div className="mb-4  flex flex-col gap-4 hidden sm:block sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[30px] font-bold tracking-[-0.05em] text-[#2b2b2b]">
              Assignments
            </h2>
            <p className="text-sm text-[#8f8f8f]">
              Manage and create assignments for your classroom
            </p>
          </div>
        </div>

        <div className="mb-5 flex items-center gap-3">
          <button className="bg-white flex h-12 shrink-0 items-center gap-3 rounded-full border border-[#ececec] px-4 text-sm text-[#7b7b7b] w-[130px] lg:w-[160px]">
            <Filter className="h-4 w-4" />
            Filter By
          </button>
          <label className="bg-white flex h-12 flex-1 items-center gap-3 rounded-full border border-[#ececec] px-4">
            <Search className="h-4 w-4 text-[#a0a0a0]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Assignment"
              className="w-full bg-transparent text-sm text-[#2a2a2a] outline-none placeholder:text-[#b3b3b3]"
            />
          </label>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          {filteredAssignments.map((assignment) => (
            <AssignmentCard
              key={assignment._id}
              assignment={assignment}
              onDelete={() => {
                setAssignments(
                  assignments.filter((a) => a._id !== assignment._id),
                );
              }}
            />
          ))}
        </div>
      </div>
      <div className="fixed bottom-20 right-4 z-50 flex h-[8.66vh] w-auto items-center justify-center overflow-hidden lg:bottom-0 lg:right-0 lg:w-[78.125vw]">
        <div className="absolute inset-0 hidden lg:block lg:bg-gradient-to-t lg:from-white/70 lg:to-transparent lg:backdrop-blur-md" />

        <Link
          href="/assignments/new"
          className="relative hidden h-12 items-center justify-center gap-2 rounded-full bg-[#181818] px-6 text-sm font-semibold text-white lg:inline-flex"
        >
          <Plus className="h-4 w-4 text-white" />
          <span className="text-white">Create Assignment</span>
        </Link>

        <Link
          href="/assignments/new"
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-[0_8px_20px_rgba(0,0,0,0.12)] lg:hidden"
        >
          <Plus className="h-5 w-5 text-[#ff6a3d]" />
        </Link>
      </div>
    </section>
  );
}
