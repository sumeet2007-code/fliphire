"use client";

import React from "react";
import { useFlipHire } from "@/lib/store";
import { CheckCircle2 } from "lucide-react";

export default function Toast() {
  const { toastMessage } = useFlipHire();
  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-[#F5C431]/50 bg-[#151515] px-4 py-3 text-xs font-bold text-white shadow-2xl animate-fade-in">
      <CheckCircle2 className="h-4 w-4 text-[#F5C431] shrink-0" />
      <span>{toastMessage}</span>
    </div>
  );
}
