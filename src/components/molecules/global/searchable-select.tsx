"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import debounce from "lodash/debounce";
import { Check, ChevronDown, Loader2, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchableSelectOption {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SearchableSelectOption[];
  /** Called (debounced) with the typed query; "" when the dropdown closes. */
  onSearchChange: (search: string) => void;
  isLoading?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  /** Label shown when `value` is not in the currently loaded options (e.g. edit mode). */
  fallbackLabel?: string;
  disabled?: boolean;
  hasError?: boolean;
  debounceMs?: number;
}

const SearchableSelect = ({
  id,
  value,
  onChange,
  options,
  onSearchChange,
  isLoading = false,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No results found",
  fallbackLabel,
  disabled = false,
  hasError = false,
  debounceMs = 400,
}: SearchableSelectProps) => {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  // Remember the picked label: the option list changes as the user searches.
  const [picked, setPicked] = useState<SearchableSelectOption | null>(null);

  const debouncedSearch = useMemo(
    () => debounce(onSearchChange, debounceMs),
    [onSearchChange, debounceMs],
  );
  useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);

  const close = () => {
    setOpen(false);
    setQuery("");
    debouncedSearch.cancel();
    onSearchChange("");
  };

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  const selectedLabel =
    options.find((opt) => opt.value === value)?.label ??
    (picked?.value === value ? picked.label : undefined) ??
    (value ? fallbackLabel : undefined);

  const handleSelect = (option: SearchableSelectOption) => {
    setPicked(option);
    onChange(option.value);
    close();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = options[activeIndex];
      if (option) handleSelect(option);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-invalid={hasError}
        disabled={disabled}
        onClick={() => (open ? close() : setOpen(true))}
        className={cn(
          "flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#D1D5DB] bg-white px-3 text-left text-sm focus:outline-none focus:ring-2 focus:ring-[#d6c3a5]/50 disabled:cursor-not-allowed disabled:opacity-60",
          hasError && "border-[#DC2626] focus:ring-[#DC2626]/20",
        )}
      >
        <span
          className={cn(
            "truncate",
            selectedLabel ? "text-[#1A1A1A]" : "text-[#9CA3AF]",
          )}
        >
          {selectedLabel ?? placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0 text-[#6B7280] transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-[#E5E7EB] px-3">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              aria-label={searchPlaceholder}
              aria-controls={listboxId}
              placeholder={searchPlaceholder}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
                debouncedSearch(event.target.value.trim());
              }}
              onKeyDown={handleKeyDown}
              className="h-10 w-full bg-transparent text-sm text-[#1A1A1A] placeholder:text-[#9CA3AF] focus:outline-none"
            />
            {isLoading && (
              <Loader2
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#6B7280] motion-safe:animate-spin"
              />
            )}
          </div>

          <ul
            id={listboxId}
            role="listbox"
            className="max-h-56 overflow-y-auto py-1"
          >
            {options.length === 0 && !isLoading && (
              <li className="px-3 py-2 text-sm text-[#6B7280]">{emptyText}</li>
            )}
            {options.map((option, index) => (
              <li
                key={option.value}
                role="option"
                aria-selected={option.value === value}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => handleSelect(option)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm text-[#1A1A1A]",
                  index === activeIndex && "bg-[#F7F5F0]",
                )}
              >
                <span className="truncate">{option.label}</span>
                {option.value === value && (
                  <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-[#5C4A2A]" />
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;
