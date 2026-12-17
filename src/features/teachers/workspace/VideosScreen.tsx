"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, FileVideo, Upload } from "lucide-react";
import {
  EmptyState,
  ErrorBlock,
  FieldLabel,
  LoadingBlock,
  Modal,
  StatusPill,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/features/students/workspace/ui";
import { teacherApi } from "./api";
import { useTeacherResource } from "./useTeacherResource";
import { useTeacherWorkspace } from "./TeacherShell";
import { formatShortDateEAT } from "./format";
import type { CourseOption, TeacherVideo } from "./types";

export default function TeacherVideosScreen() {
  const { profile } = useTeacherWorkspace();
  const teacherId = profile?.id || "";

  const videosState = useTeacherResource<TeacherVideo[]>(
    () => teacherApi.getTeacherVideos(teacherId),
    [teacherId],
    Boolean(teacherId),
  );
  const coursesState = useTeacherResource<CourseOption[]>(() => teacherApi.getMyCourses(), []);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const videos = useMemo(() => videosState.data || [], [videosState.data]);
  const courses = useMemo(() => coursesState.data || [], [coursesState.data]);

  const handleUpload = async (event: React.FormEvent) => {
    event.preventDefault();
    setUploadError(null);
    if (!courseId) {
      setUploadError("Choose one of your courses for this topic.");
      return;
    }
    if (!title.trim()) {
      setUploadError("Enter a lesson title.");
      return;
    }
    if (!file) {
      setUploadError("Choose a video file to upload.");
      return;
    }
    setUploading(true);
    try {
      await teacherApi.uploadTopicVideo({
        course: courseId,
        title: title.trim(),
        description: description.trim() || undefined,
        file,
      });
      setUploadOpen(false);
      setTitle("");
      setDescription("");
      setFile(null);
      setCourseId("");
      setNotice("Lesson video uploaded as a course topic.");
      videosState.reload();
    } catch (error: any) {
      setUploadError(error?.message || "Could not upload this lesson video.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-lilita text-2xl text-[#015575]">Video &amp; Materials</h2>
          <p className="mt-1 font-josefin text-sm text-slate-500">
            Videos come from your courses&apos; Topic and Subtopic content files. Uploading here
            creates a course topic with an attached video file.
          </p>
        </div>
        <button type="button" onClick={() => setUploadOpen(true)} className={primaryButtonClass}>
          <Upload className="h-4 w-4" aria-hidden="true" />
          Upload lesson video
        </button>
      </section>

      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-josefin text-sm text-emerald-800">
          {notice}
        </div>
      )}
      {videosState.error != null && (
        <ErrorBlock error={videosState.error} onRetry={videosState.reload} title="We couldn’t load your videos" />
      )}

      {videosState.error == null && (
      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-lilita text-xl text-[#015575]">Uploaded Lesson Videos</h3>
            <p className="font-josefin text-xs text-slate-500">
              From GET /api/lessons/api/videos/teacher/&lt;teacher_id&gt;/
            </p>
          </div>
          <StatusPill>{videos.length} file{videos.length === 1 ? "" : "s"}</StatusPill>
        </div>

        {!teacherId && !videosState.loading ? (
          <p className="font-josefin text-sm text-slate-500">
            Teacher profile not loaded yet. Refresh once your profile is available.
          </p>
        ) : videosState.loading && !videosState.data ? (
          <LoadingBlock label="Loading uploaded videos…" />
        ) : videos.length === 0 ? (
          <EmptyState
            title="No lesson videos uploaded yet"
            description="Upload a video against one of your courses to create a Topic with a content file. Subtopic files also appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left font-josefin text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Title</th>
                  <th className="py-2 pr-3 font-semibold">Course</th>
                  <th className="py-2 pr-3 font-semibold">Type</th>
                  <th className="py-2 pr-3 font-semibold">Uploaded</th>
                  <th className="py-2 font-semibold">File</th>
                </tr>
              </thead>
              <tbody>
                {videos.map((video) => (
                  <tr key={video.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <FileVideo className="h-4 w-4 shrink-0 text-[#01B0F1]" aria-hidden="true" />
                        <span className="font-semibold text-[#013349]">{video.title}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-slate-600">{video.course_title || "—"}</td>
                    <td className="py-3 pr-3 capitalize text-slate-600">{video.type}</td>
                    <td className="py-3 pr-3 text-slate-500">{formatShortDateEAT(video.created_at)}</td>
                    <td className="py-3">
                      {video.content_file ? (
                        <a
                          href={video.content_file}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-josefin text-xs font-semibold text-[#01B0F1] hover:text-[#015575]"
                        >
                          Open file
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">No file</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      )}

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <h3 className="font-lilita text-lg text-[#015575]">Deferred materials features</h3>
        <ul className="mt-2 space-y-1 font-josefin text-sm text-slate-500">
          <li>• Revision PDF uploads and a dedicated drafts workflow</li>
          <li>• Video view counts, ratings, and 3G/4G automatic compression</li>
          <li>• Server-side video transcoding or thumbnails</li>
        </ul>
        <p className="mt-2 font-josefin text-xs text-slate-400">
          These capabilities are not present in the current backend contract and are intentionally not
          mocked. Uploaded files are served from the backend&apos;s current media storage.
        </p>
      </section>

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload lesson video"
        subtitle="Creates a Topic on one of your courses with the uploaded content file."
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <FieldLabel htmlFor="video-course">Course</FieldLabel>
            <select
              id="video-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className={inputClass}
              disabled={uploading}
              required
            >
              <option value="">
                {coursesState.loading ? "Loading your courses…" : "Select one of your courses"}
              </option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
            {coursesState.error != null && (
              <p className="mt-1 font-josefin text-xs text-red-600">
                Could not load your courses. Please retry.
              </p>
            )}
            {!coursesState.loading && courses.length === 0 && (
              <p className="mt-1 font-josefin text-xs text-slate-500">
                You have no courses yet. Create a course first before uploading a topic video.
              </p>
            )}
          </div>
          <div>
            <FieldLabel htmlFor="video-title">Lesson title</FieldLabel>
            <input
              id="video-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
              disabled={uploading}
              maxLength={255}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="video-description">Description (optional)</FieldLabel>
            <textarea
              id="video-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className={inputClass}
              disabled={uploading}
              maxLength={1000}
            />
          </div>
          <div>
            <FieldLabel htmlFor="video-file">Video file</FieldLabel>
            <input
              id="video-file"
              type="file"
              accept="video/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-josefin text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-[#015575] file:px-3 file:py-1.5 file:font-josefin file:text-xs file:font-semibold file:text-white"
              disabled={uploading}
              required
            />
          </div>
          {uploadError && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 font-josefin text-sm text-red-700">
              {uploadError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className={secondaryButtonClass}
              disabled={uploading}
            >
              Cancel
            </button>
            <button type="submit" className={primaryButtonClass} disabled={uploading}>
              {uploading ? "Uploading…" : "Upload video"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
