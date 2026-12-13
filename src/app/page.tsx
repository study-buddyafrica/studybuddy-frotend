import React from "react";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Microscope,
  Play,
  PlaySquare,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import LandingHeader from "@/components/landing/LandingHeader";
import LandingFaq from "@/components/landing/LandingFaq";
import LandingFooter from "@/components/landing/LandingFooter";
import {
  FEATURED_EDUCATORS,
  HOW_IT_WORKS_STEPS,
  PROGRAM_TRACKS,
  ROLE_CARDS,
  TESTIMONIALS,
  VIDEO_LESSONS,
} from "@/components/landing/landingData";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

function renderProgramIcon(icon: "book" | "microscope" | "video") {
  switch (icon) {
    case "book":
      return <BookOpen aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
    case "microscope":
      return <Microscope aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
    case "video":
      return <PlaySquare aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
  }
}

function renderRoleBadgeIcon(id: string) {
  switch (id) {
    case "students":
      return <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" />;
    case "parents":
      return <Users aria-hidden="true" className="h-3.5 w-3.5" />;
    default:
      return <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />;
  }
}

export default function HomePage() {
  return (
    <div
      className={`${plusJakartaSans.className} min-h-screen flex flex-col bg-[#f5faff] text-[#003d55] overflow-x-hidden`}
    >
      <LandingHeader />

      <main className="flex-1">
        {/* 1. Hero Split Section */}
        <section className="bg-[#f5faff] py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#def0ff] px-3.5 py-1.5 text-xs font-semibold text-[#003d55]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#2abcfe]"
                />
                <span>Africa&apos;s Premier 1-on-1 Learning Platform</span>
              </div>

              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.1] tracking-tight text-[#003d55]">
                Learn Smarter with Verified African Educators
              </h1>

              <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#40484d] max-w-xl">
                Master CBC, KCSE, Cambridge IGCSE, and University coursework
                through live 1-on-1 tutoring. Connect with vetted teachers in an
                interactive HD classroom built for African learners.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center rounded-lg bg-[#015575] hover:bg-[#003d55] text-white text-sm font-bold px-6 py-3.5 transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003d55]"
                >
                  Get Started Free
                </Link>
                <Link
                  href="/tutors"
                  className="inline-flex items-center justify-center rounded-lg bg-white border border-[#c0c7ce] hover:border-[#015575] text-[#003d55] text-sm font-bold px-6 py-3.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
                >
                  Browse Tutors
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-[#40484d]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck
                    aria-hidden="true"
                    className="h-4 w-4 text-[#015575]"
                  />
                  50,000+ learners
                </span>
                <span aria-hidden="true" className="text-[#c0c7ce]">
                  •
                </span>
                <span>Vetted TSC &amp; Cambridge educators</span>
                <span aria-hidden="true" className="text-[#c0c7ce]">
                  •
                </span>
                <span>Pay safely with M-Pesa &amp; Paystack</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-white p-2.5 shadow-lg border border-[#c0c7ce]/40">
                <img
                  src="/images/landing/hero-live-session.jpg"
                  alt="Student learning in a live 1-on-1 StudyBuddy Africa video tutoring session"
                  className="w-full h-[260px] sm:h-[360px] lg:h-[440px] object-cover rounded-xl"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Programs Tracks */}
        <section className="bg-[#eaf5ff] py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#00658c]">
              PROGRAMS
            </p>
            <h2 className="mt-2 text-3xl lg:text-[36px] font-extrabold leading-tight text-[#003d55] max-w-xl">
              Learning tracks built around real education stages
            </h2>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {PROGRAM_TRACKS.map((track) => (
                <article
                  key={track.id}
                  className="rounded-xl bg-white border border-[#c0c7ce]/50 p-7 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[#def0ff]">
                      {renderProgramIcon(track.icon)}
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-[#003d55]">
                      {track.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#40484d]">
                      {track.description}
                    </p>
                  </div>
                  <Link
                    href={track.href}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#015575] hover:text-[#003d55] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575] rounded"
                  >
                    <span>{track.ctaLabel}</span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Who It's For */}
        <section className="bg-[#f5faff] py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-wider text-[#00658c]">
                BUILT FOR EVERYONE
              </p>
              <h2 className="mt-2 text-3xl lg:text-[36px] font-extrabold leading-tight text-[#003d55]">
                One platform for Students, Parents &amp; Educators
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {ROLE_CARDS.map((card) => (
                <article
                  key={card.id}
                  className="rounded-xl bg-white border border-[#c0c7ce]/50 p-7 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf5ff] px-3 py-1 text-xs font-semibold text-[#003d55]">
                      {renderRoleBadgeIcon(card.id)}
                      {card.badge}
                    </span>
                    <h3 className="mt-4 text-xl font-bold text-[#003d55]">
                      {card.title}
                    </h3>
                    <ul className="mt-5 space-y-3">
                      {card.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2.5 text-sm text-[#40484d]"
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            className="h-4 w-4 text-[#015575] mt-0.5 flex-shrink-0"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={card.href}
                    className={`mt-7 inline-flex w-full items-center justify-center rounded-lg px-4 py-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575] ${
                      card.featured
                        ? "bg-[#015575] hover:bg-[#003d55] text-white"
                        : "bg-[#eaf5ff] hover:bg-[#def0ff] text-[#003d55]"
                    }`}
                  >
                    {card.ctaLabel}
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Heart of StudyBuddy (Featured Educators) */}
        <section className="bg-[#eaf5ff] py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#00658c]">
                  HEART OF STUDYBUDDY
                </p>
                <h2 className="mt-2 text-3xl lg:text-[36px] font-extrabold leading-tight text-[#003d55]">
                  Real teachers from schools across Africa
                </h2>
              </div>
              <Link
                href="/tutors"
                className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg bg-white border border-[#c0c7ce] hover:border-[#015575] px-4 py-2.5 text-sm font-bold text-[#003d55] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
              >
                <span>Explore All Tutors</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {FEATURED_EDUCATORS.map((educator) => (
                <article
                  key={educator.id}
                  className="rounded-xl bg-white border border-[#c0c7ce]/50 overflow-hidden shadow-xs"
                >
                  <img
                    src={educator.imageSrc}
                    alt={educator.imageAlt}
                    className="w-full h-[256px] object-cover object-top"
                  />
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[#003d55]">
                        {educator.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#ffdcc0] px-2 py-0.5 text-xs font-bold text-[#7a3a00]">
                        <Star
                          aria-hidden="true"
                          className="h-3 w-3 fill-current"
                        />
                        {educator.rating}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#40484d]">
                      {educator.subtitle}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {educator.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-[#eaf5ff] px-2.5 py-1 text-[11px] font-semibold text-[#003d55]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Video Lessons Showcase */}
        <section id="video-lessons" className="bg-[#f5faff] py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#00658c]">
                  VIDEO LIBRARY
                </p>
                <h2 className="mt-2 text-3xl lg:text-[36px] font-extrabold leading-tight text-[#003d55]">
                  Short, focused lessons made for real bandwidth
                </h2>
              </div>
              <span
                aria-disabled="true"
                className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg bg-white border border-[#c0c7ce]/70 px-4 py-2.5 text-sm font-semibold text-[#40484d] cursor-default"
              >
                <span>Video Library Coming Soon</span>
              </span>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {VIDEO_LESSONS.map((video) => (
                <article
                  key={video.id}
                  className="rounded-xl bg-white border border-[#c0c7ce]/50 overflow-hidden shadow-xs"
                >
                  <div className="relative">
                    <img
                      src={video.imageSrc}
                      alt={video.imageAlt}
                      className="w-full h-[192px] object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center bg-[#001e2d]/15"
                    >
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#015575] shadow-md">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute bottom-2.5 right-2.5 rounded bg-[#001e2d]/85 px-2 py-0.5 text-[11px] font-bold text-white">
                      {video.duration}
                    </span>
                  </div>
                  <div className="p-5">
                    <span className="inline-block rounded bg-[#def0ff] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#003d55]">
                      {video.category}
                    </span>
                    <h3 className="mt-2.5 text-base font-bold text-[#003d55] leading-snug">
                      {video.title}
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. How StudyBuddy Works */}
        <section id="how-it-works" className="bg-[#eaf5ff] py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-wider text-[#00658c]">
                SIMPLE PROCESS
              </p>
              <h2 className="mt-2 text-3xl lg:text-[36px] font-extrabold leading-tight text-[#003d55]">
                How StudyBuddy Works
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <article
                  key={item.step}
                  className="rounded-xl bg-white border border-[#c0c7ce]/50 p-7 shadow-xs"
                >
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#2abcfe] text-sm font-extrabold text-[#001e2d]">
                    {item.step}
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#003d55] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#40484d]">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Testimonials + FAQ Preview */}
        <section className="bg-[#f5faff] py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-wider text-[#00658c]">
                TESTIMONIALS
              </p>
              <h2 className="mt-2 text-3xl lg:text-[36px] font-extrabold leading-tight text-[#003d55]">
                Trusted by Teachers &amp; Parents
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl bg-white border border-[#c0c7ce]/50 p-7 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div
                      aria-label="5 out of 5 stars"
                      className="flex items-center gap-1 text-[#d97706]"
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          aria-hidden="true"
                          className="h-4 w-4 fill-current"
                        />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-[#40484d]">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5">
                    <p className="text-sm font-bold text-[#003d55]">
                      {item.author}
                    </p>
                    <p className="text-xs text-[#40484d]">
                      {item.role}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {/* FAQ Preview */}
            <div className="mx-auto mt-16 max-w-3xl">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#003d55]">
                  Frequently Asked Questions
                </h3>
                <Link
                  href="/faq"
                  className="inline-flex items-center gap-1 text-sm font-bold text-[#015575] hover:text-[#003d55] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575] rounded"
                >
                  <span>View all FAQs</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
              <LandingFaq />
            </div>
          </div>
        </section>

        {/* 8. Bottom CTA Banner */}
        <section className="bg-[#eaf5ff] py-16">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="rounded-2xl bg-[#015575] px-6 py-12 sm:px-12 sm:py-16 text-center shadow-md">
              <h2 className="text-3xl lg:text-[36px] font-extrabold text-white leading-tight">
                Ready to transform your learning journey?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#8cc8ed] max-w-xl mx-auto">
                Join 50,000+ students across Africa learning smarter with
                verified 1-on-1 educators.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center rounded-lg bg-[#2abcfe] hover:bg-[#52c9ff] text-[#001e2d] text-sm font-bold px-6 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Start learning free
                </Link>
                <Link
                  href="/tutors"
                  className="inline-flex items-center justify-center rounded-lg bg-[#003d55] hover:bg-[#004c6a] text-white border border-[#8cc8ed]/40 text-sm font-bold px-6 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Browse Tutors
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
