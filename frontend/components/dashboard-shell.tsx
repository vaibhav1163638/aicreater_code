"use client";

import Link from "next/link";
import { useState,useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  FileText,
  Grid2x2,
  Library,
  Menu,
  Plus,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { fetchAssignments } from "@/lib/api";

// const [assignmentsno, setassignmentsno] = useState("");
  

//   useEffect(() => {
//     let mounted = true;

//     const load = async () => {
//       setLoading(true);
//       try {
//         const data = await fetchAssignments();
//         if (mounted) {
//           setAssignments(data.assignments);
//         }
//       } finally {
//         if (mounted) {
//           setLoading(false);
//         }
//       }
//     };

//     void load();
//     return () => {
//       mounted = false;
//     };
//   }, [setAssignments, setLoading]);



export function DashboardShell({
  children,
  title,
  subtitle,
  ctaHref = "/assignments/new",
  ctaLabel = "Create Assignment",
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  const [asscount, setAsscount] = useState<number | null>(null);
  useEffect(() => {
    async function load() {
      const data = await fetchAssignments();
      setAsscount(data.assignments.length);
    }
  
    load();
  }, []);
  const navigation = [
    { href: "#", label: "Home", icon: Grid2x2 },
    { href: "#", label: "My Groups", icon: Users },
    { href: "/assignments", label: "Assignments", icon: FileText, badge: asscount },
    { href: "#", label: "AI Teacher's Toolkit", icon: BookOpen },
    { href: "#", label: "My Library", icon: Library},
  ];
  
  
  const mobileNavigation = [
    { href: "#", label: "Home", icon: Grid2x2 },
    { href: "/assignments", label: "Assignments", icon: FileText },
    { href: "#", label: "Library", icon: Library },
    { href: "#", label: "AI Toolkit", icon: BookOpen },
  ];
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--foreground)]">
      <div className="mx-auto flex min-h-screen max-w-[1440px] gap-5 px-4 py-6 lg:px-6 print:p-0">
        <aside className="hidden w-[304px] shrink-0 rounded-[28px] border border-black/5 bg-white p-5 shadow-[0_22px_44px_rgba(15,23,42,0.08)] lg:flex lg:flex-col print:hidden">
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[linear-gradient(180deg,#E89B3B_0%,#862C1A_100%)] text-lg font-black text-white">
              V
            </div>
            <span className="text-[32px] font-bricolage font-black leading-none tracking-[-0.04em] text-[#202020]">
              VedaAI
            </span>
          </div>

          <Link
            href={ctaHref}
            className="mb-7 flex h-12 items-center justify-center gap-2 rounded-full bg-[#1f1f1f] text-sm font-semibold text-white shadow-[0_0_0_2px_#ff7a3d] transition hover:translate-y-[-1px]"
          >
            <Sparkles className="h-4 w-4 !text-white" />
            <span className="text-white">{ctaLabel}</span>
          </Link>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const active =
                pathname.startsWith(item.href) && item.href !== "#";
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-2xl px-4 py-3 text-[15px] font-medium text-[#787878] transition hover:bg-[#f2f2f2]",
                    active && "bg-[#f2f2f2] text-[#1d1d1d]",
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span className="rounded-full bg-[#ff7a3d] px-2 py-0.5 text-[11px] font-semibold text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto space-y-4">
            <button className="flex items-center gap-3 px-4 py-2 text-[15px] text-[#787878]">
              <Settings className="h-4 w-4" />
              Settings
            </button>

            <div className="rounded-[22px] bg-[#f6f6f6] p-3">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-[#f4d1b2] text-sm font-bold text-[#915c34]">
                  DP
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#222]">
                    Delhi Public School
                  </p>
                  <p className="text-xs text-[#8a8a8a]">Bokaro Steel City</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-4 print:gap-0">
          <div className="lg:hidden print:hidden">
            <div className="mb-4 flex items-center justify-between rounded-[22px] border border-black/5 bg-white px-4 py-3 shadow-[0_14px_28px_rgba(15,23,42,0.06)]">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-2xl bg-[linear-gradient(180deg,#E89B3B_0%,#862C1A_100%)] text-sm font-black text-white">
                  V
                </div>
                <span className="text-xl font-black tracking-[-0.04em] text-[#202020]">
                  VedaAI
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-[#f4d1b2] text-xs font-bold text-[#915c34]">
                  JD
                </div>
                <Menu className="h-5 w-5 text-[#303030]" />
              </div>
            </div>
          </div>
          <header className="relative flex h-[56px] items-center justify-between rounded-[18px] border border-black/5 bg-white px-4 shadow-[0_12px_24px_rgba(15,23,42,0.05)] print:hidden">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="grid h-9 w-9 place-items-center rounded-full border border-[#e7e7e7] text-[#444] transition hover:bg-[#f5f5f5]"
              >
                <span aria-hidden="true">←</span>
              </button>
              <div className="absolute left-1/2 -translate-x-1/2 sm:static sm:translate-x-0">
                <p className="text-center text-[15px] font-semibold text-[#2a2a2a]">
                  {title}
                </p>
                {subtitle ? (
                  <p className="text-xs text-[#9d9d9d]">{subtitle}</p>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="relative grid h-9 w-9 place-items-center rounded-full border border-[#ececec] text-[#404040]">
                <Bell className="h-4 w-4" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#ff7a3d]" />
              </button>
              <div className="hidden items-center gap-2 rounded-full border border-[#ececec] px-2 py-1 sm:flex">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-[#f4d1b2] text-xs font-bold text-[#915c34]">
                  JD
                </div>
                <span className="pr-2 text-sm font-semibold text-[#232323]">
                  John Doe
                </span>
              </div>
            </div>
          </header>

          <main className="flex-1 pb-24 lg:pb-0 print:pb-0">{children}</main>
        </div>
      </div>

      <nav className="fixed inset-x-3 bottom-3 z-40 rounded-[24px] bg-[#121212] px-4 py-3 shadow-[0_22px_44px_rgba(0,0,0,0.22)] lg:hidden print:hidden">
        <div className="grid grid-cols-4 items-center gap-1">
          {mobileNavigation.map((item) => {
            const active = pathname.startsWith(item.href) && item.href !== "#";
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] text-white/55",
                  active && "text-white",
                )}
              >
                <Icon className="h-4 w-4 text-white" />
                <span className="text-white">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
