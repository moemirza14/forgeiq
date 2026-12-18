"use client";

import { useState, type FormEvent } from "react";
import { useChat } from "@ai-sdk/react";
import { signOut } from "@/app/login/actions";

const connectionReady = true;

const suggestions = [
  {
    title: "Annual leave",
    question: "How much annual leave am I entitled to?",
  },
  {
    title: "Employee onboarding",
    question: "What are the mandatory onboarding requirements?",
  },
  {
    title: "Hybrid working",
    question: "What is our hybrid working policy?",
  },
  {
    title: "Learning and development",
    question: "What is my annual learning allowance?",
  },
  {
    title: "Business expenses",
    question: "How do I claim business expenses?",
  },
  {
    title: "Information security",
    question: "What are our corporate information security requirements?",
  },
];

export function PeopleAssist({ employeeName }: { employeeName: string }) {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat();

  const busy =
    status === "submitted" || status === "streaming";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!connectionReady || busy || !input.trim()) return;

    const question = input.trim();
    setInput("");

    await sendMessage({ text: question });
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa]">
      <header className="border-b border-[#27272a] bg-[#18181b]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#047857] font-bold text-white">
              PA
            </div>
            <div>
              <h1 className="text-lg font-semibold">PeopleAssist</h1>
              <p className="text-xs text-[#a1a1aa]">Meridian Capital</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-zinc-400">
              {employeeName}
            </span>
            <form action={signOut}>
              <button className="rounded-lg border border-zinc-700 px-3 py-2 text-sm hover:bg-zinc-800">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-16">
        <div className="mb-10">
          <p className="text-sm font-medium text-[#34d399]">
            Employee services
          </p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight">
            How can we help you today?
          </h2>
          <p className="mt-4 text-base text-[#a1a1aa]">
            Find answers to your questions about company policies,
            onboarding and employee benefits.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {suggestions.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setInput(item.question)}
              disabled={busy}
              className="rounded-xl border border-[#27272a] bg-[#18181b] p-5 text-left transition hover:border-[#34d399] hover:shadow-sm disabled:opacity-50"
            >
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-[#a1a1aa]">
                {item.question}
              </p>
            </button>
          ))}
        </div>

        <section className="mt-8 rounded-2xl border border-[#27272a] bg-[#18181b] p-6 shadow-sm">
          <div className="space-y-6" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id}>
                <p className="mb-2 text-sm font-semibold">
                  {message.role === "user" ? "You" : "PeopleAssist"}
                </p>
                {message.parts.map((part, index) =>
                  part.type === "text" ? (
                    <p
                      key={index}
                      className="whitespace-pre-wrap text-sm leading-7 text-[#e4e4e7]"
                    >
                      {part.text}
                    </p>
                  ) : null
                )}
              </div>
            ))}

            {busy && (
              <p className="text-sm text-[#a1a1aa]">
                Retrieving policy information...
              </p>
            )}

            {error && (
              <p role="alert" className="text-sm text-red-400">
                Unable to retrieve an answer. Please try again.
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-4">
            <label
              htmlFor="question"
              className="text-sm font-semibold"
            >
              Ask PeopleAssist
            </label>

            <textarea
              id="question"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask a question about company policies..."
              maxLength={1000}
              rows={3}
              className="mt-3 w-full resize-none rounded-xl border border-[#27272a] bg-[#09090b] p-4 text-sm outline-none focus:border-[#34d399]"
            />

            <div className="mt-4 flex items-center justify-between gap-4">
              <span className="text-xs text-[#a1a1aa]">
                {!connectionReady
                  ? "AI connection pending"
                  : "Ask one policy question at a time"}
              </span>

              <button
                type="submit"
                disabled={!connectionReady || busy || !input.trim()}
                className="rounded-lg bg-[#047857] px-5 py-3 text-sm font-medium text-white disabled:opacity-40"
              >
                {busy ? "Working..." : "Ask PeopleAssist"}
              </button>
            </div>
          </form>
        </section>

        <p className="mt-6 text-center text-xs text-[#a1a1aa]">
          Synthetic demonstration data only. Do not submit personal
          or confidential information.
        </p>
      </main>
    </div>
  );
}
