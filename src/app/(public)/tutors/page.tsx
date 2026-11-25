'use client';
import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FaStar, FaSearch } from "react-icons/fa";

interface Tutor {
  id: number;
  name: string;
  subject: string;
  bio: string;
  qualifications: string[];
  subjects: string[];
  rating: number;
  school: string;
  grade: string;
  curriculum: string;
  country: string;
  image: string;
}

const tutorsData: Tutor[] = [
  {
    id: 1,
    name: "Kwamboka Abigael",
    subject: "Mathematics & Science",
    bio: "Mathematics & science specialist with 10+ years classroom experience.",
    qualifications: ["M.Sc. in Mathematics", "Certified Science Teacher"],
    subjects: ["Math", "Physics", "Chemistry"],
    rating: 4.9,
    school: "Nairobi Girls Secondary School",
    grade: "Forms 1–4",
    curriculum: "KCSE & CBC",
    country: "Kenya",
    image: "/images/teacher4.jpg",
  },
  {
    id: 2,
    name: "Peace Omondi",
    subject: "Languages & Literature",
    bio: "Languages specialist with structured and engaging immersion lessons.",
    qualifications: ["B.A. in English Literature", "TESOL Certified"],
    subjects: ["English", "Literature", "French"],
    rating: 4.8,
    school: "Alliance High School",
    grade: "All Grades",
    curriculum: "Cambridge & CBC",
    country: "Kenya",
    image: "/images/teacher2.jpg",
  },
  {
    id: 3,
    name: "Kamau Mwangi",
    subject: "Computer Studies & Coding",
    bio: "Hands-on programming tutor covering Python, Web Development, and Robotics.",
    qualifications: ["B.Sc. in Computer Science", "Certified Full-Stack Engineer"],
    subjects: ["Python", "Coding", "Web Development"],
    rating: 4.9,
    school: "Strathmore School",
    grade: "Grades 7–12",
    curriculum: "CBC & International",
    country: "Kenya",
    image: "/images/teacher3.jpg",
  },
];

export default function TutorsPage() {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tutorsData;
    return tutorsData.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.curriculum.toLowerCase().includes(q) ||
        t.subjects.some((s) => s.toLowerCase().includes(q))
    );
  }, [search]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-4xl font-bold font-lilita text-[#015575] mb-4">
          Find Your Ideal Educator
        </h1>
        <p className="text-gray-600 font-josefin text-lg">
          Discover vetted, certified teachers ready to provide personalized 1-on-1 instruction.
        </p>
        <div className="mt-8 relative max-w-md mx-auto">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            placeholder="Search by subject, curriculum, or educator name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-5 py-3 rounded-full border border-gray-200 outline-none focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/20 font-josefin text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {filtered.map((tutor) => (
          <div
            key={tutor.id}
            className="rounded-2xl border border-gray-100 bg-[#f8fcff] p-6 flex flex-col justify-between hover:shadow-xl transition-all duration-300"
          >
            <div>
              <div className="flex items-center gap-4 mb-4">
                <img
                  src={tutor.image}
                  alt={tutor.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#01B0F1]"
                  onError={(e) => {
                    // Fallback avatar
                    (e.target as HTMLImageElement).src = "/images/tut.jpg";
                  }}
                />
                <div>
                  <h2 className="font-bold font-lilita text-xl text-[#015575]">
                    {tutor.name}
                  </h2>
                  <div className="flex items-center gap-1 text-yellow-500 text-xs font-semibold">
                    <FaStar />
                    <span>{tutor.rating}</span>
                    <span className="text-gray-400 font-normal">(Verified)</span>
                  </div>
                </div>
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#01B0F1] mb-2">
                {tutor.curriculum}
              </p>
              <p className="text-sm text-gray-600 font-josefin mb-4 leading-relaxed">
                {tutor.bio}
              </p>
              <div className="flex flex-wrap gap-1.5 mb-6">
                {tutor.subjects.map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-1 rounded-full bg-white border border-gray-200 text-xs font-medium text-gray-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <Link
              href={`/signup?role=student&tutor=${tutor.id}`}
              className="w-full py-3 rounded-xl bg-[#015575] hover:bg-[#01B0F1] text-white font-semibold text-center text-sm transition"
            >
              Book Session
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
