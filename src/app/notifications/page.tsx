"use client";

import React, { useState } from "react";
import { Bell, CheckCheck, Mail } from "lucide-react";
import { useFlipHire } from "@/lib/store";
import { NotificationItem } from "@/types";

export default function NotificationsPage() {
  const { myNotifications, markNotificationRead } = useFlipHire();
  const [filter, setFilter] = useState<"all" | NotificationItem["eventType"]>("all");

  const filtered = myNotifications.filter(
    (n) => filter === "all" || n.eventType === filter
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            <Bell className="h-3.5 w-3.5" /> Real-Time Activity &amp; Alerts
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Notifications</h1>
          <p className="mt-1 text-sm text-[#A0A0A0]">
            Reverse invitation alerts, match confirmations, interview reminders, and verification updates.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#262626] bg-[#151515] px-3 py-2 text-xs text-[#A0A0A0]">
          <Mail className="h-3.5 w-3.5 text-[#F5C431]" />
          Email Adapter: Ready (`EMAIL_PROVIDER_API_KEY` boundary)
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "invitation", "match", "interview", "message", "verification"] as const).map(
          (ev) => (
            <button
              key={ev}
              type="button"
              onClick={() => setFilter(ev)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize ${
                filter === ev
                  ? "bg-[#F5C431] text-[#080808] font-semibold"
                  : "border border-[#262626] bg-[#151515] text-[#A0A0A0] hover:text-white"
              }`}
            >
              {ev}
            </button>
          )
        )}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="fh-card p-10 text-center text-sm text-[#A0A0A0]">
            No notifications in this category.
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className={`fh-card p-5 flex items-start justify-between gap-4 ${
                !n.isRead ? "border-[#F5C431]/40" : ""
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-[#F5C431]" />}
                  <h2 className="text-sm font-bold text-white">{n.title}</h2>
                  <span className="rounded-md border border-[#262626] bg-[#080808] px-2 py-0.5 text-[10px] uppercase text-[#A0A0A0]">
                    {n.eventType}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#A0A0A0]">{n.message}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#777]">
                  <span>{new Date(n.createdAt).toLocaleString("en-IN")}</span>
                  {n.emailDispatchedNote && <span>• {n.emailDispatchedNote}</span>}
                </div>
              </div>

              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#262626] px-3 py-1.5 text-xs text-[#F5C431] hover:border-[#F5C431]"
                >
                  <CheckCheck className="h-3.5 w-3.5" /> Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
