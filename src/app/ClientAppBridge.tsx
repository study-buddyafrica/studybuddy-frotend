'use client';
import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FaUserGraduate, FaChalkboardTeacher, FaUsers } from "react-icons/fa";

function subscribe() {
  return () => {};
}

export default function ClientAppBridge({ slug = [] }: { slug?: string[] }) {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const currentPath = "/" + slug.join("/");

  if (!isClient) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#015575] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1e293b]">
      <Navbar />
      <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold font-lilita text-[#015575] mb-4">
            StudyBuddy Africa Portal
          </h1>
          <p className="text-gray-600 font-josefin max-w-xl mx-auto">
            Access authenticated learning hubs, schedule management, and live classroom portals.
          </p>
          <div className="inline-block mt-4 px-4 py-1.5 rounded-full bg-blue-50 text-[#015575] text-xs font-mono font-semibold">
            Active Route: {currentPath}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Link
            href="/student-dashboard"
            className="p-6 rounded-2xl bg-[#f8fcff] border border-gray-100 hover:shadow-lg transition flex flex-col items-center text-center"
          >
            <FaUserGraduate className="text-4xl text-[#01B0F1] mb-4" />
            <h3 className="text-lg font-bold font-lilita text-[#015575] mb-2">Student Dashboard</h3>
            <p className="text-xs text-gray-600 font-josefin">Access curriculum lessons, revision materials, and attendance.</p>
          </Link>

          <Link
            href="/teacher-dashboard"
            className="p-6 rounded-2xl bg-[#f8fcff] border border-gray-100 hover:shadow-lg transition flex flex-col items-center text-center"
          >
            <FaChalkboardTeacher className="text-4xl text-[#015575] mb-4" />
            <h3 className="text-lg font-bold font-lilita text-[#015575] mb-2">Teacher Dashboard</h3>
            <p className="text-xs text-gray-600 font-josefin">Manage schedules, live classroom links, and earnings.</p>
          </Link>

          <Link
            href="/parent-dashboard/home"
            className="p-6 rounded-2xl bg-[#f8fcff] border border-gray-100 hover:shadow-lg transition flex flex-col items-center text-center"
          >
            <FaUsers className="text-4xl text-teal-600 mb-4" />
            <h3 className="text-lg font-bold font-lilita text-[#015575] mb-2">Parent Dashboard</h3>
            <p className="text-xs text-gray-600 font-josefin">Monitor progress tracking, invoices, and tutor feedback.</p>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
