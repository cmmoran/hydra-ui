"use client";

import type { TextareaHTMLAttributes } from "react";
import { useRef } from "react";

type EscapableTextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export function EscapableTextarea(props: EscapableTextareaProps) {
  const lastValue = useRef<string | null>(null);

  return (
    <textarea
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
