import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { WorkspaceHeader } from "@/features/workspace/components/workspace-header";
import { WORKSPACE_MODULES } from "@/features/workspace/modules";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Appel Groups | Workspace Control Center" },
      {
        name: "description",
        content:
          "Access your APPEL GROUPS workspace, manage tasks, attendance, SOPs, reports and client work in one corporate control center.",
      },
      { property: "og:title", content: "Appel Groups | Workspace Control Center" },
      {
        property: "og:description",
        content:
          "Access your APPEL GROUPS workspace, manage tasks, attendance, SOPs, reports and client work in one corporate control center.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WorkspaceControlCenter,
});

function SmallHeaderApple() {
  return (
    <svg viewBox="740 90 600 660" className="size-8" aria-hidden="true">
      <defs>
        <radialGradient id="appel-small-grad" cx="0.3" cy="0.25" r="0.85">
          <stop offset="0%" stopColor="#FF4D63" />
          <stop offset="45%" stopColor="#DC1234" />
          <stop offset="100%" stopColor="#7A0318" />
        </radialGradient>
      </defs>
      <path
        d="M1048 210C1085 172 1180 150 1252 200C1340 262 1350 400 1310 510C1272 616 1190 714 1120 700C1088 694 1076 682 1048 682C1020 682 1008 694 976 700C906 714 824 616 786 510C746 400 756 262 844 200C916 150 1011 172 1048 210Z"
        fill="url(#appel-small-grad)"
      />
      <path
        d="M1048 208C1044 170 1052 134 1078 104"
        fill="none"
        stroke="#5A0A14"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M1062 148C1078 94 1132 76 1192 86C1178 142 1124 172 1062 148Z"
        fill="#D10F2F"
      />
    </svg>
  );
}

function WorkspaceControlCenter() {
  const { user } = useAuth();
  const visibleModules = WORKSPACE_MODULES.filter(
    (m) => !user || !m.roles || m.roles.includes(user.role),
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [fading, setFading] = useState(false);

  const safeIndex = activeIndex < visibleModules.length ? activeIndex : 0;
  const activeModule = visibleModules[safeIndex] ?? visibleModules[0];

  const handleSelectIndex = (idx: number) => {
    if (idx === safeIndex) return;
    setFading(true);
    setActiveIndex(idx);
  };

  useEffect(() => {
    if (!fading) return;
    const t = window.setTimeout(() => setFading(false), 250);
    return () => window.clearTimeout(t);
  }, [fading, safeIndex]);

  const ActiveIcon = activeModule?.icon;

  return (
    <div className="home-desktop-shell flex min-h-screen flex-col overflow-x-clip bg-[#FFFFFF] font-sans text-[#1C0A0D]">
      <WorkspaceHeader compactApple={<SmallHeaderApple />} />

      <main className="mx-auto flex w-full flex-1 flex-col justify-between px-5 pb-5 pt-4 min-[900px]:grid min-[900px]:min-h-0 min-[900px]:grid-cols-[minmax(0,640px)_1fr] min-[900px]:items-stretch min-[900px]:gap-8 min-[900px]:px-16 min-[900px]:pb-5 min-[900px]:pt-[clamp(12px,2.8vh,36px)]">
        {/* Left Column */}
        <div className="flex flex-1 flex-col justify-between min-[900px]:min-h-0">
          <div className="flex flex-1 flex-col min-[900px]:min-h-0">
            {/* Welcome block */}
            <section className="shrink-0">
              <h1 className="font-poppins text-[24px] font-bold leading-[1.12] tracking-tight text-[#1C0A0D] min-[900px]:text-[clamp(24px,4.6vh,36px)]">
                Welcome to Appel Groups
              </h1>
              <p className="mt-1.5 text-[13px] leading-normal text-[#8D7A7D] min-[900px]:text-[clamp(12px,1.8vh,14px)]">
                Access your workspace, manage tasks, and stay connected with your team.
              </p>
            </section>

            {/* 5 Equal-Height Module Rows */}
            <nav
              aria-label="Workspace modules"
              className="mt-4 flex flex-1 flex-col min-[900px]:mt-[clamp(10px,2.2vh,28px)] min-[900px]:min-h-0"
            >
              <ul className="flex w-full max-w-[640px] flex-1 flex-col min-[900px]:min-h-0">
                {visibleModules.map((module, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <li key={module.to} className="flex flex-1 min-[900px]:min-h-0">
                      <Link
                        to={module.to}
                        onMouseEnter={() => handleSelectIndex(idx)}
                        onFocus={() => handleSelectIndex(idx)}
                        className="group flex w-full flex-1 items-center justify-between gap-4 py-2.5 focus-visible:outline-hidden min-[900px]:min-h-0 min-[900px]:py-0"
                      >
                        <div className="flex min-w-0 items-baseline gap-5 sm:gap-8">
                          <span
                            className={cn(
                              "w-6 shrink-0 text-[12px] font-semibold tabular-nums transition-colors duration-200 min-[900px]:text-[13px]",
                              isActive ? "text-[#D10F2F]" : "text-[#C9B6B9]",
                            )}
                          >
                            {module.number}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "truncate font-poppins font-bold leading-[1.08] tracking-tight transition-colors duration-200",
                                isActive
                                  ? "text-[26px] text-[#D10F2F] min-[900px]:text-[clamp(26px,5vh,44px)]"
                                  : "text-[22px] text-[#1C0A0D] min-[900px]:text-[clamp(22px,4.2vh,36px)]",
                              )}
                            >
                              {module.title}
                            </p>
                            <p className="mt-0.5 truncate text-[12px] text-[#8D7A7D] min-[900px]:text-[clamp(11px,1.7vh,13px)]">
                              {module.description}
                            </p>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex shrink-0 items-center justify-center rounded-full transition-all duration-200 size-[40px] min-[900px]:size-[clamp(36px,6.5vh,52px)]",
                            isActive
                              ? "bg-[#D10F2F] text-[#FFFFFF] shadow-[0_12px_28px_-4px_rgba(209,15,47,0.45)]"
                              : "bg-transparent text-[#C9B6B9]",
                          )}
                        >
                          <ArrowRight className="size-4 min-[900px]:size-5" strokeWidth={2} />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <footer className="shrink-0 pt-3 min-[900px]:pt-1">
            <p className="text-[11px] text-[#8D7A7D]">
              © {new Date().getFullYear()} APPEL GROUPS · Workspace Control Center
            </p>
          </footer>
        </div>

        {/* Right Column: Large Glossy Apple (hidden below 900px) */}
        {activeModule && ActiveIcon ? (
          <div className="hidden h-full min-h-0 items-center justify-center min-[900px]:flex">
            <div className="animate-apple-float relative flex h-full max-h-[80vh] items-center justify-center">
              {/* Soft blurred shadow below apple */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 left-1/2 h-10 w-[62%] -translate-x-1/2 rounded-full bg-[#D10F2F]/20 blur-2xl"
              />

              <svg
                viewBox="740 70 600 680"
                className="h-[min(100%,80vh)] w-auto overflow-visible select-none"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="appel-hero-grad" cx="0.3" cy="0.25" r="0.85">
                    <stop offset="0%" stopColor="#FF4D63" />
                    <stop offset="45%" stopColor="#DC1234" />
                    <stop offset="100%" stopColor="#7A0318" />
                  </radialGradient>
                </defs>
                {/* Apple body */}
                <path
                  d="M1048 210C1085 172 1180 150 1252 200C1340 262 1350 400 1310 510C1272 616 1190 714 1120 700C1088 694 1076 682 1048 682C1020 682 1008 694 976 700C906 714 824 616 786 510C746 400 756 262 844 200C916 150 1011 172 1048 210Z"
                  fill="url(#appel-hero-grad)"
                />
                {/* Stem */}
                <path
                  d="M1048 208C1044 170 1052 134 1078 104"
                  fill="none"
                  stroke="#5A0A14"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                {/* Leaf */}
                <path
                  d="M1062 148C1078 94 1132 76 1192 86C1178 142 1124 172 1062 148Z"
                  fill="#D10F2F"
                />
                {/* Gloss */}
                <path
                  d="M822 330C830 275 865 232 915 222"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.35"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
              </svg>

              {/* Centered Active Module Content inside the Apple */}
              <div
                key={activeModule.to}
                className={cn(
                  "absolute inset-x-0 top-[55%] flex -translate-y-1/2 flex-col items-center px-12 text-center text-[#FFFFFF] transition-opacity duration-250",
                  fading ? "opacity-80" : "opacity-100",
                )}
              >
                <ActiveIcon
                  className="size-[clamp(48px,11vh,92px)] text-[#FFFFFF]"
                  strokeWidth={1.65}
                  aria-hidden="true"
                />
                <h2 className="mt-[clamp(10px,2vh,20px)] font-poppins text-[clamp(24px,4.8vh,44px)] font-bold leading-tight tracking-tight text-[#FFFFFF]">
                  {activeModule.title}
                </h2>
                <p className="mt-1.5 max-w-[260px] text-[clamp(11px,1.7vh,14px)] leading-relaxed text-[#FFFFFF]/90">
                  {activeModule.description}
                </p>
                <Link
                  to={activeModule.to}
                  className="mt-[clamp(12px,2.6vh,28px)] inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-[clamp(18px,2.2vw,28px)] py-[clamp(7px,1.2vh,12px)] text-[clamp(12px,1.7vh,14px)] font-semibold text-[#D10F2F] shadow-[0_10px_24px_-6px_rgba(28,10,13,0.28)] transition-transform duration-200 hover:scale-105 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Open</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
