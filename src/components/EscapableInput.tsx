"use client";

import type { InputHTMLAttributes } from "react";
import { useRef } from "react";

type EscapableInputProps = InputHTMLAttributes<HTMLInputElement>;

export function EscapableInput(props: EscapableInputProps) {
  const lastValue = useRef<string | null>(null);

  return (
    <input
      {...props}
      onFocus={(event) => {
        lastValue.current = event.currentTarget.value;
        props.onFocus?.(event);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.currentTarget.value = lastValue.current ?? "";
          event.currentTarget.blur();
          return;
        }
        props.onKeyDown?.(event);
      }}
    />
  );
}
