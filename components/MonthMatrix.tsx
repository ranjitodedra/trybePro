"use client";

import type { ReactNode } from "react";
import type { AnalyticsResult } from "@/lib/habit-matrix/analytics";
import { DAYS, MONTHS } from "@/lib/habit-matrix/constants";
import { getCheck } from "@/lib/habit-matrix/storage";
import type { CheckData, Habit } from "@/lib/habit-matrix/types";
import { buildWeeks, isToday } from "@/lib/habit-matrix/utils";
import { CheckCell } from "./CheckCell";

interface MonthMatrixProps {
  habits: Habit[];
  checkData: CheckData;
  currentYear: number;
  currentMonth: number;
  analytics: AnalyticsResult;
  editingId: string | null;
  editName: string;
  onEditNameChange: (value: string) => void;
  onStartEdit: (habit: Habit) => void;
  onFinishEdit: (id: string, fallback: string) => void;
  onDeleteHabit: (id: string) => void;
  onToggleCheck: (day: number, habitId: string) => void;
}

function getDailyStat(analytics: AnalyticsResult, day: number) {
  return analytics.dailyStats.find((s) => s.day === day);
}

export function MonthMatrix({
  habits,
  checkData,
  currentYear,
  currentMonth,
  analytics,
  editingId,
  editName,
  onEditNameChange,
  onStartEdit,
  onFinishEdit,
  onDeleteHabit,
  onToggleCheck,
}: MonthMatrixProps) {
  const weeks = buildWeeks(currentYear, currentMonth);
  const monthShort = MONTHS[currentMonth].slice(0, 3);
  const progressByHabit = new Map(
    analytics.habitProgress.map((p) => [p.habit.id, p])
  );

  const flatDays = weeks.flat();

  const renderDayCell = (
    day: number | null,
    key: string,
    className?: string,
    renderContent?: (d: number) => ReactNode
  ) => {
    if (day === null) {
      return (
        <td key={key} className={`day-slot empty-slot${className ? ` ${className}` : ""}`} />
      );
    }

    const isT = isToday(currentYear, currentMonth, day);
    return (
      <td
        key={key}
        className={`day-slot${isT ? " today-cell" : ""}${className ? ` ${className}` : ""}`}
      >
        {renderContent ? renderContent(day) : null}
      </td>
    );
  };

  return (
    <div className="matrix-table-wrap">
      <table className="month-matrix excel-matrix">
        <thead>
          <tr className="week-header-row">
            <th className="habit-col corner-cell" rowSpan={2}>
              {MONTHS[currentMonth]} {currentYear}
            </th>
            {weeks.map((_, wi) => (
              <th key={`week-${wi}`} colSpan={7} className="week-block-header">
                Week {wi + 1}
              </th>
            ))}
            <th className="goal-col corner-cell" rowSpan={2}>
              Goal
            </th>
          </tr>
          <tr className="dow-header-row">
            {weeks.map((_, wi) =>
              DAYS.map((dow) => (
                <th key={`${wi}-${dow}`} className="dow-col">
                  {dow.toUpperCase()}
                </th>
              ))
            )}
          </tr>
        </thead>

        <tbody className="matrix-habits">
          {habits.map((h) => {
            const prog = progressByHabit.get(h.id);
            const done = prog?.done ?? 0;
            const goal = prog?.goal ?? analytics.goalDays;
            const barPct = goal > 0 ? Math.round((done / goal) * 100) : 0;

            return (
              <tr key={h.id}>
                <td className="habit-label-cell">
                  <div className="habit-label-inner">
                    <span className="habit-label-emoji">{h.emoji}</span>
                    {editingId === h.id ? (
                      <input
                        className="habit-name-input"
                        value={editName}
                        onChange={(e) => onEditNameChange(e.target.value)}
                        onBlur={() => onFinishEdit(h.id, h.name)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            onFinishEdit(h.id, h.name);
                          }
                        }}
                        autoFocus
                      />
                    ) : (
                      <span className="habit-label-name">{h.name}</span>
                    )}
                    <div className="habit-actions">
                      <button
                        type="button"
                        className="habit-btn edit"
                        title="Edit name"
                        onClick={() => onStartEdit(h)}
                      >
                        ✏️
                      </button>
                      <button
                        type="button"
                        className="habit-btn del"
                        title="Remove habit"
                        onClick={() => onDeleteHabit(h.id)}
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                </td>

                {weeks.map((week, wi) =>
                  week.map((day, di) =>
                    renderDayCell(day, `${h.id}-${wi}-${di}`, undefined, (d) => {
                      const checked = getCheck(checkData, d, h.id);
                      const isT = isToday(currentYear, currentMonth, d);
                      return (
                        <CheckCell
                          checked={checked}
                          isToday={isT}
                          title={`${h.name} — ${monthShort} ${d}`}
                          onToggle={() => onToggleCheck(d, h.id)}
                        />
                      );
                    })
                  )
                )}

                <td className="goal-cell">
                  <div className="goal-cell-inner">
                    <span className="goal-number">{goal}</span>
                    <div className="goal-bar-track">
                      <div className="goal-bar-fill" style={{ width: `${barPct}%` }} />
                    </div>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>

        <tfoot className="matrix-summary">
          <tr className="summary-sparkline-row">
            <td className="summary-label-cell"> </td>
            {flatDays.map((day, i) =>
              renderDayCell(day, `spark-${i}`, "summary-data-cell", (d) => {
                const stat = getDailyStat(analytics, d);
                const pct = stat?.pct ?? 0;
                return (
                  <div className="mini-bar-wrap" title={`${pct}%`}>
                    <div className="mini-bar" style={{ height: `${Math.max(pct, 4)}%` }} />
                  </div>
                );
              })
            )}
            <td className="goal-cell summary-total-cell"> </td>
          </tr>

          <tr className="summary-row">
            <td className="summary-label-cell">Habit completed</td>
            {flatDays.map((day, i) =>
              renderDayCell(day, `done-${i}`, "summary-data-cell", (d) => {
                const stat = getDailyStat(analytics, d);
                return <span className="summary-val">{stat?.done ?? 0}</span>;
              })
            )}
            <td className="goal-cell summary-total-cell">
              <span className="summary-total">{analytics.done}</span>
            </td>
          </tr>

          <tr className="summary-row">
            <td className="summary-label-cell">Habit remaining</td>
            {flatDays.map((day, i) =>
              renderDayCell(day, `left-${i}`, "summary-data-cell", (d) => {
                const stat = getDailyStat(analytics, d);
                return <span className="summary-val">{stat?.left ?? 0}</span>;
              })
            )}
            <td className="goal-cell summary-total-cell">
              <span className="summary-total">{analytics.remaining}</span>
            </td>
          </tr>

          <tr className="summary-row summary-pct-row">
            <td className="summary-label-cell">percentage</td>
            {flatDays.map((day, i) =>
              renderDayCell(day, `pct-${i}`, "summary-data-cell", (d) => {
                const stat = getDailyStat(analytics, d);
                return (
                  <span className="summary-val summary-pct">
                    {stat?.pct ?? 0}%
                  </span>
                );
              })
            )}
            <td className="goal-cell summary-total-cell">
              <span className="summary-total summary-pct">
                {analytics.pctDecimal.toFixed(2)}%
              </span>
            </td>
          </tr>
        </tfoot>
      </table>

      {habits.length === 0 && (
        <p className="empty-hint matrix-empty">Add a habit to start tracking.</p>
      )}
    </div>
  );
}
