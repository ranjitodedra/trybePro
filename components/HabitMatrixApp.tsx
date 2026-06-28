"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { computeAnalytics } from "@/lib/habit-matrix/analytics";
import { EMOJIS, MONTHS } from "@/lib/habit-matrix/constants";
import {
  getCheck,
  loadCheckData,
  loadHabits,
  saveCheckData,
  saveHabits,
  setCheck,
} from "@/lib/habit-matrix/storage";
import type { CheckData, Habit } from "@/lib/habit-matrix/types";
import { genId } from "@/lib/habit-matrix/utils";
import { AppHeader } from "./AppHeader";
import { MonthMatrix } from "./MonthMatrix";
import { MonthlyOverview } from "./MonthlyOverview";
import { TrendChart } from "./TrendChart";

export function HabitMatrixApp() {
  const now = new Date();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [checkData, setCheckData] = useState<CheckData>({});
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(now.getMonth());
  const [newHabitName, setNewHabitName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [toast, setToast] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const d = new Date();
    setHabits(loadHabits());
    setCheckData(loadCheckData(d.getFullYear(), d.getMonth()));
    setMounted(true);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setToastVisible(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 2000);
  }, []);

  const persistHabits = useCallback((next: Habit[]) => {
    setHabits(next);
    saveHabits(next);
  }, []);

  const persistChecks = useCallback(
    (next: CheckData) => {
      setCheckData(next);
      saveCheckData(currentYear, currentMonth, next);
    },
    [currentYear, currentMonth]
  );

  const changeMonth = useCallback(
    (delta: number) => {
      let y = currentYear;
      let m = currentMonth + delta;
      if (m < 0) {
        m = 11;
        y--;
      } else if (m > 11) {
        m = 0;
        y++;
      }
      setCurrentYear(y);
      setCurrentMonth(m);
      setCheckData(loadCheckData(y, m));
    },
    [currentYear, currentMonth]
  );

  const toggleCheck = useCallback(
    (day: number, habitId: string) => {
      const next = setCheck(checkData, day, habitId, !getCheck(checkData, day, habitId));
      persistChecks(next);
    },
    [checkData, persistChecks]
  );

  const addHabit = useCallback(() => {
    const name = newHabitName.trim();
    if (!name) return;
    const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    persistHabits([...habits, { id: genId(), emoji, name }]);
    setNewHabitName("");
    showToast("Habit added: " + name);
  }, [habits, newHabitName, persistHabits, showToast]);

  const deleteHabit = useCallback(
    (id: string) => {
      persistHabits(habits.filter((h) => h.id !== id));
      showToast("Habit removed");
    },
    [habits, persistHabits, showToast]
  );

  const startEdit = useCallback((habit: Habit) => {
    setEditingId(habit.id);
    setEditName(habit.name);
  }, []);

  const finishEdit = useCallback(
    (id: string, fallback: string) => {
      const name = editName.trim() || fallback;
      persistHabits(habits.map((h) => (h.id === id ? { ...h, name } : h)));
      setEditingId(null);
    },
    [editName, habits, persistHabits]
  );

  const analytics = useMemo(
    () => computeAnalytics(habits, checkData, currentYear, currentMonth),
    [habits, checkData, currentYear, currentMonth]
  );

  if (!mounted) {
    return (
      <div className="app">
        <div className="app-loading">Loading…</div>
      </div>
    );
  }

  return (
    <>
      <div className="app">
        <AppHeader
          currentYear={currentYear}
          currentMonth={currentMonth}
          newHabitName={newHabitName}
          onNewHabitNameChange={setNewHabitName}
          onAddHabit={addHabit}
          onPrevMonth={() => changeMonth(-1)}
          onNextMonth={() => changeMonth(1)}
        />

        <div className="app-body">
          <div className="tracker-panel">
            <div className="tracker-hscroll">
              <MonthMatrix
                habits={habits}
                checkData={checkData}
                currentYear={currentYear}
                currentMonth={currentMonth}
                analytics={analytics}
                editingId={editingId}
                editName={editName}
                onEditNameChange={setEditName}
                onStartEdit={startEdit}
                onFinishEdit={finishEdit}
                onDeleteHabit={deleteHabit}
                onToggleCheck={toggleCheck}
              />
            </div>

            <div className="tracker-bottom">
              <div className="chart-section">
                <div className="chart-section-title">Habit chart</div>
                <TrendChart
                  key={`${currentYear}-${currentMonth}`}
                  labels={analytics.chartLabels}
                  chartPct={analytics.chartPct}
                  avgRate={analytics.avgRate}
                  monthName={MONTHS[currentMonth]}
                />
              </div>

              <MonthlyOverview analytics={analytics} />
            </div>
          </div>
        </div>
      </div>

      <div className={`toast${toastVisible ? " show" : ""}`}>{toast}</div>
    </>
  );
}
