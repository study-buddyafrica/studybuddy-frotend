import React from "react";
import BlankLayout from "@/components/layouts/BlankLayout";

export default function AuthGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <BlankLayout>{children}</BlankLayout>;
}
