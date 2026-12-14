"use client";

import dynamic from "next/dynamic";

export const PaystackDepositModal = dynamic(
  () => import("./PaystackDepositModal"),
  { ssr: false }
);

export const IntasendPayment = dynamic(
  () => import("./Intasend"),
  { ssr: false }
);
