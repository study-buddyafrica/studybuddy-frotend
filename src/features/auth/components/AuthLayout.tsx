import React from "react";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return <div className="blank-layout min-h-screen bg-slate-50">{children}</div>;
}
