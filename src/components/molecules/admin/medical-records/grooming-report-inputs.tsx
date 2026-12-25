"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";
import type { IGroomingOption } from "@/src/interfaces/user/grooming-reports";
import type { GroomingChecklistName } from "@/src/interfaces/user/grooming-reports";
import {
  MAX_GROOMING_SCORE,
  MIN_GROOMING_SCORE,
  toggleChecklistCode,
} from "@/src/utils/medical/grooming-form";

const SCORES = Array.from(
  { length: MAX_GROOMING_SCORE - MIN_GROOMING_SCORE + 1 },
  (_, index) => MIN_GROOMING_SCORE + index,
);

interface ScoreInputProps {
  id: string;
  label: string;
  value: number | undefined;
  error?: string;
  onChange: (value: number) => void;
}

/** 1 to 5, where 5 is best. */
export const ScoreInput = ({ id, label, value, error, onChange }: ScoreInputProps) => {
  const group = useRef<HTMLDivElement>(null);

  // Radio pattern: one tab stop, and the arrow keys move between the scores
  const handleKeyDown = (event: React.KeyboardEvent, score: number) => {
    const forward = event.key === "ArrowRight" || event.key === "ArrowUp";
    const backward = event.key === "ArrowLeft" || event.key === "ArrowDown";
    if (!forward && !backward) return;
    event.preventDefault();
    const next = Math.min(
      Math.max(score + (forward ? 1 : -1), MIN_GROOMING_SCORE),
      MAX_GROOMING_SCORE,
    );
    onChange(next);
    group.current
      ?.querySelectorAll<HTMLButtonElement>("[role=radio]")
      [next - MIN_GROOMING_SCORE]?.focus();
  };

  return (
    <div className="grid gap-1.5">
      <span id={`${id}-label`} className="text-sm font-medium text-[#374151]">
        {label} <span className="text-[#DC2626]">*</span>
      </span>
      <div
        ref={group}
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        className="flex gap-1.5"
      >
        {SCORES.map((score) => (
          <button
            key={score}
            id={score === MIN_GROOMING_SCORE ? id : undefined}
            type="button"
            role="radio"
            aria-checked={value === score}
            tabIndex={
              value === score || (value === undefined && score === MIN_GROOMING_SCORE) ? 0 : -1
            }
            onKeyDown={(event) => handleKeyDown(event, score)}
            onClick={() => onChange(score)}
            className={cn(
              "h-10 w-10 cursor-pointer rounded-lg border text-sm font-semibold transition-colors",
              value === score
                ? "border-[#5C4A2A] bg-[#5C4A2A] text-white"
                : "border-[#D1D5DB] bg-white text-[#374151] hover:bg-[#F3F4F6]",
            )}
          >
            {score}
          </button>
        ))}
      </div>
      <p className="text-xs text-[#6B7280]">
        {MIN_GROOMING_SCORE} = lowest, {MAX_GROOMING_SCORE} = best
      </p>
      {error && <p className="text-xs text-[#B91C1C]">{error}</p>}
    </div>
  );
};

interface ChecklistInputProps {
  name: GroomingChecklistName;
  title: string;
  options: IGroomingOption[];
  value: string[];
  idPrefix: string;
  onChange: (value: string[]) => void;
}

/** Tick boxes of one checklist; an "all good" option clears the others (and the other way round). */
export const ChecklistInput = ({
  name,
  title,
  options,
  value,
  idPrefix,
  onChange,
}: ChecklistInputProps) => (
  <fieldset className="grid gap-1.5">
    <legend className="text-sm font-medium text-[#374151]">{title}</legend>
    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
      {options.map((option) => {
        const id = `${idPrefix}-${name}-${option.value}`;
        return (
          <label
            key={option.value}
            htmlFor={id}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-[#374151]"
          >
            <input
              id={id}
              type="checkbox"
              checked={value.includes(option.value)}
              onChange={() =>
                onChange(toggleChecklistCode(name, value, option.value))
              }
              className="h-4 w-4 cursor-pointer accent-[#5C4A2A]"
            />
            {option.label}
          </label>
        );
      })}
    </div>
  </fieldset>
);
