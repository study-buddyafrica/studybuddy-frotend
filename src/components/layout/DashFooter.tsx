import React from "react";

export default function DashFooter() {
  return (
    <footer className="p-4 text-center text-gray-500 border-t bg-gray-50 mt-auto">
      <p className="text-xs text-gray-500">&copy; {new Date().getFullYear()} StudyBuddy Africa. All rights reserved.</p>
    </footer>
  );
}
