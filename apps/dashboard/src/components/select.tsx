"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  size?: "sm" | "md";
  dir?: "ltr" | "rtl";
}

/**
 * Reusable accessible dropdown select supporting both controlled (`value` + `onChange`)
 * and uncontrolled (`name` + `defaultValue`) form usage with RTL/LTR support.
 */
export function Select({
  options,
  value,
  defaultValue = "",
  onChange,
  name,
  id,
  placeholder,
  disabled = false,
  ariaLabel,
  className,
  size = "md",
  dir,
}: SelectProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === currentValue);
  const displayLabel = selectedOption?.label ?? placeholder ?? "";

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const selectValue = (nextValue: string) => {
    if (!isControlled) setInternalValue(nextValue);
    onChange?.(nextValue);
    setOpen(false);
  };

  const findNextEnabledIndex = (start: number, step: 1 | -1): number => {
    if (options.length === 0) return -1;
    let idx = start;
    for (let i = 0; i < options.length; i++) {
      idx = (idx + step + options.length) % options.length;
      if (!options[idx]?.disabled) return idx;
    }
    return -1;
  };

  const openMenu = () => {
    if (disabled) return;
    const selectedIdx = options.findIndex((opt) => opt.value === currentValue && !opt.disabled);
    setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : findNextEnabledIndex(-1, 1));
    setOpen(true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        if (!open) {
          openMenu();
        } else {
          setHighlightedIndex((prev) => findNextEnabledIndex(prev, 1));
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        if (!open) {
          openMenu();
        } else {
          setHighlightedIndex((prev) => findNextEnabledIndex(prev < 0 ? 0 : prev, -1));
        }
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        if (!open) {
          openMenu();
        } else if (highlightedIndex >= 0 && options[highlightedIndex] && !options[highlightedIndex].disabled) {
          selectValue(options[highlightedIndex].value);
        }
        break;
      }
      case "Escape": {
        if (open) {
          event.preventDefault();
          setOpen(false);
        }
        break;
      }
      case "Tab": {
        if (open) setOpen(false);
        break;
      }
    }
  };

  return (
    <div ref={containerRef} className="relative" dir={dir}>
      {name && <input type="hidden" name={name} value={currentValue} />}

      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-start text-sm text-foreground transition-colors",
          "hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "disabled:cursor-not-allowed disabled:opacity-50",
          size === "sm" ? "h-9" : "h-10",
          !selectedOption && "text-muted-foreground",
          className,
        )}
      >
        <span className="truncate">{displayLabel}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={cn(
            "absolute z-50 mt-1.5 max-h-60 min-w-full overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-lift",
          )}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === currentValue;
            const isHighlighted = idx === highlightedIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                aria-disabled={opt.disabled}
                onMouseEnter={() => !opt.disabled && setHighlightedIndex(idx)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  if (!opt.disabled) selectValue(opt.value);
                }}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors",
                  isHighlighted && "bg-muted text-foreground",
                  isSelected && "font-medium text-primary",
                  opt.disabled && "cursor-not-allowed opacity-45",
                )}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
