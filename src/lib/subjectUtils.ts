/**
 * Subject Normalization Utilities (BUG-008)
 *
 * Provides a consistent normalization boundary for teacher and curriculum subjects
 * across the frontend application. Prevents raw backend objects (e.g. { id, name }
 * or { subject: "Math" }) from leaking '[object Object]' into the UI.
 */

/**
 * Normalizes a single subject entry into a clean, safe string label.
 */
export const normalizeSubject = (sub: unknown): string => {
  if (sub === null || sub === undefined) {
    return "";
  }

  if (typeof sub === "string") {
    const trimmed = sub.trim();
    return trimmed === "[object Object]" ? "" : trimmed;
  }

  if (typeof sub === "number") {
    return String(sub);
  }

  if (typeof sub === "object") {
    const s = sub as Record<string, unknown>;
    // Check candidates in order of contract preference
    const candidateFields = [
      s.name,
      s.subject,
      s.title,
      s.label,
      s.subject_name,
      s.name_en,
      s.value,
    ];

    for (const candidate of candidateFields) {
      if (typeof candidate === "string") {
        const trimmed = candidate.trim();
        if (trimmed.length > 0 && trimmed !== "[object Object]") {
          return trimmed;
        }
      } else if (typeof candidate === "number") {
        return String(candidate);
      } else if (candidate && typeof candidate === "object") {
        const nested = normalizeSubject(candidate);
        if (nested.length > 0) {
          return nested;
        }
      }
    }

    // Safe final fallback: never return '[object Object]'
    return "";
  }

  return "";
};

/**
 * Normalizes an array or single value of subjects into a clean array of string labels.
 * Filters out null, undefined, empty strings, and duplicates while preserving order.
 */
export const normalizeSubjectList = (subjects: unknown): string[] => {
  if (!subjects) {
    return [];
  }

  const rawArray = Array.isArray(subjects) ? subjects : [subjects];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of rawArray) {
    const label = normalizeSubject(item);
    if (label && label.length > 0 && !seen.has(label)) {
      seen.add(label);
      result.push(label);
    }
  }

  return result;
};

/**
 * Formats a subject list into a human-readable comma-separated string.
 */
export const formatSubjects = (
  subjects: unknown,
  emptyFallback: string = "",
): string => {
  const list = normalizeSubjectList(subjects);
  return list.length > 0 ? list.join(", ") : emptyFallback;
};
