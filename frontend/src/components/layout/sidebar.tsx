
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  ArrowLeftRight,
  Network,
  ChartNoAxesCombined,
  SlidersHorizontal,
  FlaskConical,
} from "lucide-react";

const navigation = [
  {
    name: "Overview",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Transactions",
    href: "/transactions",
    icon: ArrowLeftRight,
  },
  {
    name: "Processors",
    href: "/processors",
    icon: Network,
  },
  {
    name: "Algorithm Lab",
    href: "/algorithms",
    icon: ChartNoAxesCombined,
  },
  {
    name: "Simulation Studio",
    href: "/simulation",
    icon: SlidersHorizontal,
  },
  {
    name: "Research",
    href: "/research",
    icon: FlaskConical,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-dvh w-[64px] shrink-0 flex-col overflow-y-auto bg-sidebar text-sidebar-text lg:w-[224px]">
      <Link
        href="/"
        aria-label="RouteIQ home"
        className="flex h-[76px] shrink-0 items-center justify-center gap-3 lg:justify-start lg:px-6"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M4 14H11L19 5H24M11 14L19 23H24"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <circle cx="4" cy="14" r="2.5" fill="#FFFFFF" />
          <circle cx="24" cy="5" r="2.5" fill="#FFFFFF" />
          <circle cx="24" cy="23" r="2.5" fill="#FFFFFF" />
        </svg>

        <span className="hidden text-[21px] font-semibold text-white lg:block">
          RouteIQ
        </span>
      </Link>

      <nav
        aria-label="Main navigation"
        className="mt-4 flex flex-col gap-1 px-2 lg:px-3"
      >
        {navigation.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/" &&
              pathname.startsWith(`${item.href}/`));

          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.name}
              aria-label={item.name}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-[42px] items-center justify-center gap-3 rounded-[5px] text-[13px] font-medium transition-colors focus-visible:outline-white lg:justify-start lg:px-3 ${
                active
                  ? "bg-[#263244] text-white"
                  : "hover:bg-[#1e293b] hover:text-white"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-2 left-0 w-[3px] rounded-r-sm bg-[#7395ff]"
                />
              )}

              <Icon
                size={18}
                strokeWidth={1.7}
                aria-hidden="true"
                className="shrink-0"
              />

              <span className="hidden lg:block">
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden px-6 pb-6 pt-8 lg:block">
        <div className="text-[12px] font-medium text-slate-300">
          Simulation environment
        </div>

        <div className="mt-1 text-[11px] text-slate-400">
          Synthetic payment data
        </div>
      </div>
    </aside>
  );
}
