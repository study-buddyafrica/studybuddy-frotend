"use client";

import React from "react";
// @ts-expect-error legacy JSX component
import Transactions from "@/components/admin/Transactions";

export default function AdminTransactionsPage() {
  return <Transactions />;
}
