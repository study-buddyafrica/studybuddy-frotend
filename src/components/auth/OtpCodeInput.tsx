'use client';
import React, { useCallback, useEffect, useRef } from "react";

const DIGIT_COUNT = 6;

export interface OtpCodeInputProps {
  value?: string;
  onChange?: (val: string) => void;
  length?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  idPrefix?: string;
}

/**
 * Segmented OTP code input with active-cell focus ring.
 */
const OtpCodeInput = ({
  value = "",
  onChange,
  length = DIGIT_COUNT,
  disabled = false,
  autoFocus = true,
  idPrefix = "otp",
}: OtpCodeInputProps) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const digits = Array.from({ length }, (_, i) => value[i] || "");

  useEffect(() => {
    if (autoFocus && inputsRef.current[0]) {
      inputsRef.current[0].focus();
    }
  }, [autoFocus]);

  const emit = useCallback(
    (next: string) => {
      const cleaned = next.replace(/\D/g, "").slice(0, length);
      onChange?.(cleaned);
    },
    [length, onChange],
  );

  const focusAt = (index: number) => {
    const el = inputsRef.current[index];
    if (el) el.focus();
  };

  const handleChange = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "");
    if (cleaned.length > 1) {
      const code = cleaned.slice(0, length);
      emit(code);
      focusAt(Math.min(code.length, length) - 1);
      return;
    }
    const digit = cleaned.slice(-1);
    const next = digits.map((d, i) => (i === index ? digit : d)).join("");
    emit(next.replace(/\s/g, ""));
    if (digit && index < length - 1) focusAt(index + 1);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[index]) {
        const next = digits.map((d, i) => (i === index ? "" : d)).join("");
        emit(next);
      } else if (index > 0) {
        focusAt(index - 1);
        const next = digits.map((d, i) => (i === index - 1 ? "" : d)).join("");
        emit(next);
      }
      return;
    }
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      focusAt(index - 1);
    }
    if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      focusAt(index + 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = (e.clipboardData?.getData("text") || "").replace(/\D/g, "");
    if (pasted) {
      emit(pasted.slice(0, length));
      focusAt(Math.min(pasted.length, length) - 1);
    }
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      {digits.map((digit, index) => {
        const isFilled = Boolean(digit);
        return (
          <input
            key={index}
            id={`${idPrefix}-${index}`}
            ref={(el) => {
              inputsRef.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={length}
            value={digit}
            disabled={disabled}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            aria-label={`Digit ${index + 1} of ${length}`}
            className={`w-11 h-14 sm:w-12 sm:h-16 text-center font-lilita text-2xl sm:text-3xl rounded-xl border-2 transition-all outline-none ${
              isFilled
                ? "border-[#01B0F1] bg-sky-50/50 text-[#015575] shadow-sm"
                : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
            } focus:border-[#01B0F1] focus:ring-4 focus:ring-[#01B0F1]/20 disabled:bg-slate-50 disabled:text-slate-400 disabled:border-slate-200`}
          />
        );
      })}
    </div>
  );
};

export default OtpCodeInput;
