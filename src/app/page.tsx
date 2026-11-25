import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  FaChalkboardTeacher,
  FaUserGraduate,
  FaUsers,
  FaBookOpen,
  FaStar,
  FaCheckCircle,
  FaArrowRight,
} from "react-icons/fa";

export default function HomePage() {
  const roleCards = [
    {
      title: "Educator",
      role: "teacher",
      path: "/signup?role=teacher",
      icon: FaChalkboardTeacher,
      description: "Empower learners across Africa with your curriculum expertise.",
      features: [
        "Flexible teaching schedule",
        "Curriculum-aligned live classroom",
        "Competitive compensation",
        "Direct student progress tracking",
      ],
    },
    {
      title: "K-12 Student",
      role: "student",
      path: "/signup?role=student&education_level=k-12",
      icon: FaUserGraduate,
      description: "Master CBC, Cambridge, KNEC and international curricula.",
      features: [
        "1-on-1 live interactive sessions",
        "Vetted top-tier educators",
        "Integrated whiteboard & chat",
        "Revision materials & homework help",
      ],
    },
    {
      title: "Parent",
      role: "parent",
      path: "/signup?role=parent",
      icon: FaUsers,
      description: "Oversee your child&apos;s academic journey with real-time visibility.",
      features: [
        "Verified & vetted teachers",
        "Real-time attendance & feedback",
        "Secure transparent Paystack billing",
        "Direct tutor communications",
      ],
    },
    {
      title: "Higher Education",
      role: "student",
      path: "/signup?role=student&education_level=university",
      icon: FaBookOpen,
      description: "Specialized coursework tutoring, research guidance and exam prep.",
      features: [
        "Subject-matter specialist educators",
        "STEM & humanities course modules",
        "On-demand scheduling",
        "Exam preparation workshops",
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1e293b]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#f8fcff] to-white">
        <div className="mx-auto max-w-7xl text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#01B0F1]/10 text-[#015575] font-medium text-sm mb-8">
            <FaStar className="text-yellow-500" />
            <span>Africa&apos;s Premier 1-on-1 Learning Platform</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-lilita text-[#015575] tracking-tight max-w-4xl mx-auto leading-tight sm:leading-none">
            Learn Smarter with Collaborative Study Sessions
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed font-josefin">
            Connect with vetted curriculum specialists, interactive live classrooms, and structured coursework tailored for learners across Africa.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#01B0F1] hover:bg-[#015575] text-white font-semibold text-lg transition shadow-lg shadow-[#01B0F1]/20 flex items-center justify-center gap-2"
            >
              <span>Get Started Free</span>
              <FaArrowRight className="text-sm" />
            </Link>
            <Link
              href="/tutors"
              className="w-full sm:w-auto px-8 py-4 rounded-full border border-gray-300 hover:border-[#015575] text-[#015575] font-semibold text-lg transition bg-white"
            >
              Find a Tutor
            </Link>
          </div>
        </div>
      </section>

      {/* Role Selector Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold font-lilita text-[#015575]">
              Tailored for Every Learning Journey
            </h2>
            <p className="mt-4 text-gray-600 font-josefin max-w-xl mx-auto">
              Select your path to access personalized dashboards, scheduling tools, and verified educators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {roleCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-gray-100 bg-[#f8fcff] p-6 sm:p-8 flex flex-col justify-between hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div>
                    <div className="w-14 h-14 rounded-xl bg-[#01B0F1]/10 text-[#015575] flex items-center justify-center text-2xl mb-6">
                      <Icon />
                    </div>
                    <h3 className="text-2xl font-bold font-lilita text-[#015575] mb-2">
                      {card.title}
                    </h3>
                    <p className="text-sm text-gray-600 font-josefin mb-6 leading-relaxed">
                      {card.description}
                    </p>
                    <ul className="space-y-2.5 mb-8">
                      {card.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs sm:text-sm text-gray-700 font-josefin"
                        >
                          <FaCheckCircle className="text-[#01B0F1] mt-0.5 flex-shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href={card.path}
                    className="w-full py-3 rounded-xl bg-[#015575] hover:bg-[#01B0F1] text-white font-semibold text-center text-sm transition"
                  >
                    Join as {card.title}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="mx-auto max-w-7xl text-center">
          <h2 className="text-3xl sm:text-4xl font-bold font-lilita text-[#015575] mb-4">
            How StudyBuddy Works
          </h2>
          <p className="text-gray-600 font-josefin max-w-xl mx-auto mb-16">
            Start learning in 3 simple steps with verified tutors across multiple curricula.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-[#01B0F1] text-white flex items-center justify-center font-bold font-lilita text-xl mb-6">
                1
              </div>
              <h3 className="text-xl font-bold font-lilita text-[#015575] mb-2">
                Choose Your Subject & Level
              </h3>
              <p className="text-gray-600 font-josefin text-sm leading-relaxed">
                Filter verified tutors by subject, curriculum (CBC, KNEC, Cambridge), grade, and hourly pricing.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-[#01B0F1] text-white flex items-center justify-center font-bold font-lilita text-xl mb-6">
                2
              </div>
              <h3 className="text-xl font-bold font-lilita text-[#015575] mb-2">
                Book & Pay Seamlessly
              </h3>
              <p className="text-gray-600 font-josefin text-sm leading-relaxed">
                Schedule a flexible time slot and pay securely via Paystack with instant receipt confirmation.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-[#01B0F1] text-white flex items-center justify-center font-bold font-lilita text-xl mb-6">
                3
              </div>
              <h3 className="text-xl font-bold font-lilita text-[#015575] mb-2">
                Learn in Live Interactive Classroom
              </h3>
              <p className="text-gray-600 font-josefin text-sm leading-relaxed">
                Collaborate with audio, HD video, Excalidraw synchronized whiteboard, and shared revision materials.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#015575] text-white text-center">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl sm:text-4xl font-bold font-lilita mb-6">
            Ready to Accelerate Your Academic Excellence?
          </h2>
          <p className="text-white/80 font-josefin text-lg max-w-2xl mx-auto mb-10">
            Join hundreds of students, parents, and educators on Africa&apos;s most trusted learning network.
          </p>
          <Link
            href="/signup"
            className="inline-block px-8 py-4 rounded-full bg-[#01B0F1] hover:bg-white hover:text-[#015575] text-white font-semibold text-lg transition shadow-lg"
          >
            Create Your Free Account
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
