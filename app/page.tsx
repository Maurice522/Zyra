"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type Chat = {
  id: string;
  title: string;
  messages: Message[];
};

const linkify = (text: string) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.replace(urlRegex, "[$1]($1)");
};

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([
    {
      id: "chat-1",
      title: "New Chat",
      messages: [
        {
          role: "assistant",
          content: "Hi Maurice 👋, What's on your mind?",
        },
      ],
    },
  ]);

  const [activeChatId, setActiveChatId] = useState("chat-1");
  const [input, setInput] = useState("");

  const activeChat = chats.find((c) => c.id === activeChatId)!;

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput("");

    // Show user message immediately
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === activeChatId
          ? {
              ...chat,
              title:
                chat.title === "New Chat"
                  ? userMessage.slice(0, 20)
                  : chat.title,
              messages: [
                ...chat.messages,
                { role: "user", content: userMessage },
                { role: "assistant", content: "Thinking..." },
              ],
            }
          : chat
      )
    );

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await res.json();

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChatId
            ? {
                ...chat,
                messages: chat.messages.map((msg, i, arr) =>
                  i === arr.length - 1
                    ? { role: "assistant", content: data.text }
                    : msg
                ),
              }
            : chat
        )
      );
    } catch {
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChatId
            ? {
                ...chat,
                messages: chat.messages.map((msg, i, arr) =>
                  i === arr.length - 1
                    ? {
                        role: "assistant",
                        content: "Something went wrong. Please try again.",
                      }
                    : msg
                ),
              }
            : chat
        )
      );
    }
  };

  const createNewChat = () => {
    const newChat: Chat = {
      id: crypto.randomUUID(),
      title: "New Chat",
      messages: [
        {
          role: "assistant",
          content: "Hi Maurice 👋, What's on your mind?",
        },
      ],
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  };

  return (
    <div className="flex h-screen bg-zinc-100 dark:bg-black">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <button
          onClick={createNewChat}
          className="mb-4 w-full rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black"
        >
          + New Chat
        </button>

        <div className="flex flex-col gap-1">
          {chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => setActiveChatId(chat.id)}
              className={`truncate rounded-lg px-3 py-2 text-left text-sm ${
                chat.id === activeChatId
                  ? "bg-zinc-200 dark:bg-zinc-800"
                  : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
              }`}
            >
              {chat.title}
            </button>
          ))}
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="flex items-center justify-center border-b border-zinc-200 bg-white py-4 dark:border-zinc-800 dark:bg-zinc-950">
          <h1 className="text-xl font-semibold text-black dark:text-white">
            Zyra 🏄
          </h1>
        </header>

        {/* Messages */}
        <main className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto flex max-w-3xl flex-col gap-4">
            {activeChat.messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                    msg.role === "user"
                      ? "bg-black text-white dark:bg-white dark:text-black"
                      : "bg-white text-zinc-800 shadow dark:bg-zinc-900 dark:text-zinc-100"
                  }`}
                >
                  <ReactMarkdown
                    components={{
                      strong: ({ children }) => (
                        <strong className="font-semibold">{children}</strong>
                      ),
                      ul: ({ children }) => (
                        <ul className="list-disc pl-5 space-y-1">{children}</ul>
                      ),
                      li: ({ children }) => <li>{children}</li>,
                      p: ({ children }) => (
                        <p className="mb-2 leading-relaxed">{children}</p>
                      ),
                      a: ({ href, children }) => (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline hover:text-blue-800"
                        >
                          {children}
                        </a>
                      ),
                    }}
                  >
                    {linkify(msg.content)}
                  </ReactMarkdown>
                </div>
              </div>
            ))}
          </div>
        </main>

        {/* Input */}
        <footer className="border-t border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex max-w-3xl gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Message Zyra..."
              className="flex-1 rounded-full border border-zinc-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
            />
            <button
              onClick={sendMessage}
              className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black"
            >
              Send
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
