"use client";

import React, { useEffect, useRef } from "react";
import { FaBookOpen, FaCheckCircle, FaTimes } from "react-icons/fa";

interface CourseSummary {
  title?: string;
  name?: string;
  cover_image?: string | null;
  thumbnail?: string | null;
}

interface EnrollmentSuccessModalProps {
  open: boolean;
  course?: CourseSummary | null;
  message?: string;
  onClose?: () => void;
  onViewMaterials?: () => void;
  onGoToDashboard?: () => void;
}

export default function EnrollmentSuccessModal({
  open,
  course,
  message,
  onClose,
  onViewMaterials,
  onGoToDashboard,
}: EnrollmentSuccessModalProps) {
  const primaryBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const previousActiveElement = document.activeElement;
    primaryBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (previousActiveElement instanceof HTMLElement) {
        previousActiveElement.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const courseTitle = course?.title || course?.name || "Course";
  const thumbnail = course?.cover_image || course?.thumbnail || null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enrollment-success-title"
      onClick={(event: React.MouseEvent<HTMLDivElement>) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl font-josefin">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        >
          <FaTimes />
        </button>

        <div className="flex flex-col items-center text-center">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={courseTitle}
              className="mb-4 h-32 w-full rounded-xl object-cover"
            />
          ) : (
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
              <FaCheckCircle className="text-3xl" />
            </div>
          )}

          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
            <FaCheckCircle /> Enrolled
          </span>

          <h2
            id="enrollment-success-title"
            className="font-lilita text-2xl text-[#015575]"
          >
            Enrollment Confirmed
          </h2>
          <p className="mt-1 text-sm font-semibold text-gray-800">
            {courseTitle}
          </p>
          <p className="mt-2 text-sm text-gray-600">
            {message ||
              `You are now enrolled in ${courseTitle}. You can access all course materials right away.`}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button
            ref={primaryBtnRef}
            type="button"
            onClick={onViewMaterials}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#015575] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#01415e] focus:outline-none focus:ring-2 focus:ring-[#01B0F1]"
          >
            <FaBookOpen /> View Course Materials
          </button>
          <button
            type="button"
            onClick={onGoToDashboard}
            className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#01B0F1]"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
