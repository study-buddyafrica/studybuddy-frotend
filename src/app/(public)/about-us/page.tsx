import React from "react";
import Link from "next/link";
import { FaCheckCircle, FaGraduationCap, FaHandsHelping, FaGlobeAfrica } from "react-icons/fa";

export const metadata = {
  title: "About Us | StudyBuddy Africa",
  description: "Learn about StudyBuddy Africa, our vision, mission, and dedication to democratizing quality education across Africa.",
};

export default function AboutUsPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl sm:text-5xl font-bold font-lilita text-[#015575] mb-6">
          About StudyBuddy Africa
        </h1>
        <p className="text-lg text-gray-600 font-josefin leading-relaxed">
          A transformative e-learning platform redefining education across Africa. We bridge the gap between ambitious learners and vetted top-tier educators through interactive live technology.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <div className="bg-[#f8fcff] p-8 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#01B0F1]/10 text-[#015575] flex items-center justify-center text-2xl mb-4">
            <FaGlobeAfrica />
          </div>
          <h2 className="text-2xl font-bold font-lilita text-[#015575] mb-3">Our Vision</h2>
          <p className="text-gray-600 font-josefin leading-relaxed text-sm sm:text-base">
            Every student, regardless of geography or background, deserves equal access to world-class learning and mentorship to thrive in a digital future.
          </p>
        </div>

        <div className="bg-[#f8fcff] p-8 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#01B0F1]/10 text-[#015575] flex items-center justify-center text-2xl mb-4">
            <FaHandsHelping />
          </div>
          <h2 className="text-2xl font-bold font-lilita text-[#015575] mb-3">Our Mission</h2>
          <p className="text-gray-600 font-josefin leading-relaxed text-sm sm:text-base">
            Democratize curriculum-aligned tutoring, empower passionate educators with sustainable livelihoods, and cultivate critical thinking across the continent.
          </p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-8 sm:p-12 mb-16 shadow-sm">
        <h2 className="text-3xl font-bold font-lilita text-[#015575] mb-8 text-center">
          Why Choose StudyBuddy Africa?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            "Nationwide network of verified educators across CBC, KNEC, Cambridge & University curricula",
            "Interactive live classrooms with synchronized whiteboard and direct audio/video",
            "Affordable, transparent pay-as-you-go and subscription options via Paystack",
            "Mobile-friendly architecture optimized for low-bandwidth networks",
            "Comprehensive revision materials, past papers, and recorded video sessions",
            "Real-time student progress tracking and dedicated parent oversight portals",
          ].map((point) => (
            <div key={point} className="flex items-start gap-3">
              <FaCheckCircle className="text-[#01B0F1] mt-1 flex-shrink-0" />
              <span className="text-gray-700 font-josefin text-sm sm:text-base">{point}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center bg-[#015575] text-white rounded-2xl p-10">
        <h3 className="text-2xl sm:text-3xl font-bold font-lilita mb-4">Join the Movement</h3>
        <p className="text-white/80 font-josefin max-w-xl mx-auto mb-8">
          Whether you are a student, parent, or passionate teacher, StudyBuddy Africa is built for you.
        </p>
        <Link
          href="/signup"
          className="inline-block px-8 py-3.5 rounded-full bg-[#01B0F1] hover:bg-white hover:text-[#015575] font-semibold text-white transition"
        >
          Get Started Today
        </Link>
      </div>
    </div>
  );
}
