import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#015575]">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-32 text-center">
        <h1 className="font-lilita text-7xl sm:text-9xl text-[#01B0F1]">404</h1>
        <h2 className="mt-4 font-lilita text-2xl sm:text-3xl text-[#015575]">
          Page Not Found
        </h2>
        <p className="mt-2 max-w-md font-josefin text-base text-gray-600">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          href="/"
          className="mt-8 rounded-full bg-[#01B0F1] px-8 py-3.5 font-josefin font-semibold text-white transition hover:bg-[#015575]"
        >
          Back to Home
        </Link>
      </main>
      <Footer />
    </div>
  );
}
