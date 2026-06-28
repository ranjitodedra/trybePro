"use client";

interface CheckCellProps {
  checked: boolean;
  isToday: boolean;
  title: string;
  onToggle: () => void;
}

export function CheckCell({ checked, isToday, title, onToggle }: CheckCellProps) {
  return (
    <div className="cb-wrap">
      <button
        type="button"
        className={
          "cb excel-cb" +
          (checked ? " checked" : "") +
          (isToday ? " is-today" : "")
        }
        role="checkbox"
        aria-checked={checked}
        title={title}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            onToggle();
          }
        }}
      >
        {checked && (
          <svg
            className="cb-icon"
            viewBox="0 0 12 12"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 6l3 3 5-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
