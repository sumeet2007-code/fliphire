"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, Send, ShieldCheck } from "lucide-react";
import { useFlipHire } from "@/lib/store";

export default function MessagesPage() {
  const { myConversations, currentUser, sendMessage, markConversationRead } = useFlipHire();
  const [selectedId, setSelectedId] = useState<string>(myConversations[0]?.id || "");
  const [draft, setDraft] = useState("");

  const activeConvo =
    myConversations.find((c) => c.id === selectedId) || myConversations[0];

  useEffect(() => {
    if (activeConvo) {
      markConversationRead(activeConvo.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConvo?.id]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConvo || !draft.trim()) return;
    sendMessage(activeConvo.id, draft.trim());
    setDraft("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
          <MessageSquare className="h-3.5 w-3.5" /> Mutual-Match Direct Messaging
        </span>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Messages</h1>
        <p className="mt-1 text-sm text-[#A0A0A0]">
          Strictly gated to mutually matched companies and candidates — zero unsolicited cold messages.
        </p>
      </div>

      {myConversations.length === 0 ? (
        <div className="fh-card p-10 text-center text-sm text-[#A0A0A0]">
          No active conversations yet. Accept a match in{" "}
          <Link href="/invitations" className="text-[#F5C431] hover:underline">
            Invitations
          </Link>{" "}
          to unlock direct chat.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-12">
          {/* Thread list */}
          <div className="md:col-span-4 space-y-2">
            {myConversations.map((convo) => {
              const unread = convo.messages.filter(
                (m) => !m.isRead && m.senderUserId !== currentUser.id
              ).length;
              const isSelected = activeConvo?.id === convo.id;
              return (
                <button
                  key={convo.id}
                  type="button"
                  onClick={() => setSelectedId(convo.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-[#F5C431] bg-[#151515]"
                      : "border-[#262626] bg-[#0F0F0F] hover:border-[#363636]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">
                      {currentUser.role === "candidate" ? convo.companyName : convo.candidateName}
                    </span>
                    {unread > 0 && (
                      <span className="rounded-full bg-[#F5C431] px-2 py-0.5 text-[10px] font-bold text-[#080808]">
                        {unread}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-xs text-[#F5C431]">{convo.jobTitle}</div>
                  <div className="mt-1.5 text-xs text-[#A0A0A0] truncate">
                    {convo.messages[convo.messages.length - 1]?.body || "Matched conversation started"}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active conversation */}
          {activeConvo && (
            <div className="md:col-span-8 fh-card flex h-[540px] flex-col justify-between p-5">
              <div className="flex items-center justify-between border-b border-[#262626] pb-3">
                <div>
                  <h2 className="text-base font-bold text-white">
                    {currentUser.role === "candidate"
                      ? activeConvo.companyName
                      : activeConvo.candidateName}
                  </h2>
                  <p className="text-xs text-[#A0A0A0]">{activeConvo.jobTitle}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> Mutual Match Verified
                </span>
              </div>

              <div className="my-4 flex-1 space-y-3 overflow-y-auto pr-1">
                {activeConvo.messages.map((msg) => {
                  const isMine = msg.senderUserId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                          isMine
                            ? "bg-[#F5C431] text-[#080808] font-medium"
                            : "border border-[#262626] bg-[#080808] text-white"
                        }`}
                      >
                        {msg.body}
                      </div>
                      <span className="mt-1 text-[10px] text-[#777]">
                        {msg.senderName} •{" "}
                        {new Date(msg.createdAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSend} className="flex gap-2 border-t border-[#262626] pt-3">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message regarding interview slots, role details, or compensation..."
                  className="flex-1 rounded-xl border border-[#262626] bg-[#080808] px-4 py-2.5 text-sm text-white placeholder-[#666] focus:border-[#F5C431] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5C431] px-4 py-2.5 text-sm font-semibold text-[#080808] hover:bg-[#e5b525]"
                >
                  <Send className="h-4 w-4" /> Send
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
