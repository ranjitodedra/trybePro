"use client";

import { MONTHS } from "@/lib/habit-matrix/constants";

interface AppHeaderProps {
  currentYear: number;
  currentMonth: number;
  newHabitName: string;
  onNewHabitNameChange: (value: string) => void;
  onAddHabit: () => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function AppHeader({
  currentYear,
  currentMonth,
  newHabitName,
  onNewHabitNameChange,
  onAddHabit,
  onPrevMonth,
  onNextMonth,
}: AppHeaderProps) {
  return (
    <header className="app-header excel-header">
      <div className="app-header-left">
        <div className="logo-row">
          <div className="logo-icon">⚡</div>
          <div className="app-title">HabitMatrix</div>
        </div>
      </div>

      <div className="app-header-center">
        <div className="month-nav excel-month-nav">
          <button type="button" onClick={onPrevMonth} title="Previous month">
            &#8249;
          </button>
          <span className="month-label excel-month-title">
            {MONTHS[currentMonth]} {currentYear}
          </span>
          <button type="button" onClick={onNextMonth} title="Next month">
            &#8250;
          </button>
        </div>
      </div>

      <div className="app-header-right add-habit">
        <input
          type="text"
          placeholder="New habit name…"
          maxLength={36}
          autoComplete="off"
          value={newHabitName}
          onChange={(e) => onNewHabitNameChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAddHabit();
            }
          }}
        />
        <button type="button" className="add-btn" title="Add habit" onClick={onAddHabit}>
          +
        </button>
      </div>
    </header>
  );
}
