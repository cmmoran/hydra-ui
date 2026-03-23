"use client";

import type { ClipboardEvent, KeyboardEvent } from "react";
import { useId, useMemo, useRef, useState } from "react";

type DelimiterStrategy = "comma" | "space";

type MultiValueInputProps = {
  label: string;
  name: string;
  value: string[];
  onChange: (next: string[]) => void;
  delimiter: DelimiterStrategy;
  placeholder?: string;
  helperText?: string;
  validateItem?: (value: string) => boolean;
  suggestions?: string[];
};

function splitInput(value: string, delimiter: DelimiterStrategy): string[] {
  const parts = delimiter === "comma" ? value.split(",") : value.split(/\s+/);
  return parts.map((part) => part.trim()).filter(Boolean);
}

function joinOutput(values: string[], delimiter: DelimiterStrategy): string {
  return delimiter === "comma" ? values.join(",") : values.join(" ");
}

export function MultiValueInput({
  label,
  name,
  value,
  onChange,
  delimiter,
  placeholder,
  helperText,
  validateItem,
  suggestions,
}: MultiValueInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [hasTyped, setHasTyped] = useState(false);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const filteredSuggestions = useMemo(() => {
    if (!suggestions || suggestions.length === 0) return [];
    const needle = inputValue.trim().toLowerCase();
    return suggestions
      .filter((option) => !value.includes(option))
      .filter((option) =>
        needle.length === 0 ? true : option.toLowerCase().startsWith(needle),
      )
      .slice(0, 6);
  }, [inputValue, suggestions, value]);

  const invalidItems = useMemo(() => {
    if (!validateItem) return new Set<string>();
    return new Set(value.filter((item) => !validateItem(item)));
  }, [validateItem, value]);

  const commitValues = (raw: string) => {
    const nextItems = splitInput(raw, delimiter);
    if (nextItems.length === 0) return;
    onChange([...value, ...nextItems]);
    setInputValue("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setInputValue("");
      setHasTyped(false);
      setIsFocused(false);
      event.currentTarget.blur();
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      commitValues(inputValue);
      return;
    }

    if (delimiter === "comma" && event.key === ",") {
      event.preventDefault();
      commitValues(inputValue);
      return;
    }

    if (delimiter === "space" && event.key === " ") {
      event.preventDefault();
      commitValues(inputValue);
      return;
    }

    if (event.key === "Backspace" && inputValue.length === 0 && value.length > 0) {
      event.preventDefault();
      onChange(value.slice(0, -1));
    }
  };

  const handleBlur = () => {
    setInputValue("");
    setHasTyped(false);
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text");
    if (!text) return;
    event.preventDefault();
    const nextItems = splitInput(text, delimiter);
    if (nextItems.length === 0) return;
    onChange([...value, ...nextItems]);
  };

  return (
    <div className="grid gap-1 text-sm">
      <label htmlFor={inputId}>{label}</label>
      <input type="hidden" name={name} value={joinOutput(value, delimiter)} />
      <div
        className="rounded-md border border-border bg-surface px-2 py-2"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="flex flex-wrap gap-2">
          {value.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className={`group inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${
                invalidItems.has(item)
                  ? "bg-red-100 text-red-900"
                  : "bg-border text-text"
              }`}
            >
              <span className="font-mono">{item}</span>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onChange(value.filter((_, itemIndex) => itemIndex !== index));
                }}
                className="text-xs text-muted-foreground hover:text-foreground opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto"
                aria-label={`Remove ${item}`}
              >
                ×
              </button>
            </span>
          ))}
          <input
            id={inputId}
            ref={inputRef}
            value={inputValue}
            onChange={(event) => {
              setInputValue(event.target.value);
              setHasTyped(true);
            }}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              setIsFocused(false);
              handleBlur();
            }}
            onFocus={() => {
              setIsFocused(true);
              setHasTyped(false);
            }}
            onPaste={handlePaste}
            placeholder={placeholder}
            className="min-w-[10rem] flex-1 bg-transparent text-sm outline-none"
          />
        </div>
      </div>
      {isFocused && filteredSuggestions.length > 0 ? (
        <div className="flex flex-wrap gap-2 rounded-md border border-border bg-bg px-2 py-2">
          {filteredSuggestions.map((option) => (
            <button
              key={option}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onChange([...value, option])}
              className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-text hover:bg-bg"
            >
              {option}
            </button>
          ))}
        </div>
      ) : null}
      <div className="text-xs text-muted-foreground">
        {helperText ? `${helperText} ` : ""}
        <span className="font-mono">{joinOutput(value, delimiter) || "(empty)"}</span>
      </div>
      {invalidItems.size > 0 ? (
        <div className="text-xs text-red-700">
          One or more entries do not look like valid URIs.
        </div>
      ) : null}
    </div>
  );
}
