"use client";

import type { AnalyticsResult } from "@/lib/habit-matrix/analytics";
import { DONUT_CIRCUMFERENCE } from "@/lib/habit-matrix/constants";

interface MonthlyOverviewProps {
  analytics: AnalyticsResult;
}

function MountainLogo() {
  return (
    <svg className="brand-mountain" viewBox="0 0 48 32" aria-hidden="true">
      <path
        d="M4 28 L16 10 L24 20 L32 8 L44 28 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M20 28 L28 16 L36 28 Z"
        fill="currentColor"
        opacity="0.35"
      />
    </svg>
  );
}

export function MonthlyOverview({ analytics }: MonthlyOverviewProps) {
  return (
    <div className="overview-panel excel-overview">
      <div className="panel-section-title">Monthly Progress</div>

      <div className="donut-container">
        <svg className="donut-svg" viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="#152544"
            strokeWidth="12"
          />
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke={analytics.ringColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={DONUT_CIRCUMFERENCE}
            strokeDashoffset={
              DONUT_CIRCUMFERENCE - (analytics.pctDecimal / 100) * DONUT_CIRCUMFERENCE
            }
            transform="rotate(-90 60 60)"
            style={{ transition: "stroke-dashoffset 0.55s ease, stroke 0.4s ease" }}
          />
        </svg>
        <div className="donut-center">
          <div className="donut-done-count">{analytics.done}</div>
        </div>
      </div>

      <div className="donut-pct-label">{analytics.pctDecimal.toFixed(2)}%</div>

      <div className="brand-footer">
        <MountainLogo />
        <span className="brand-text">study structures</span>
      </div>
    </div>
  );
}
