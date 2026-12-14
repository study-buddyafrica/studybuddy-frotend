'use client';
import React from 'react';

export default function Header() {
  return (
    <header className="w-full bg-[#015575] text-white py-4 px-6 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <h1 className="text-xl font-bold font-lilita tracking-wide">StudyBuddy</h1>
        <p className="text-xs text-blue-100 hidden sm:block">Your journey to smart learning begins here!</p>
      </div>
    </header>
  );
}
