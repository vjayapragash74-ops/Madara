"use client";

import { useState } from "react";
import { Send, Plus, Menu } from "lucide-react";

export default function Home() {
  const [message, setMessage] = useState("");

  return (
    <main className="app">
      <header className="topbar">
        <button aria-label="Menu"><Menu /></button>
        <h2>MADARA</h2>
        <button aria-label="New chat"><Plus /></button>
      </header>

      <section className="chat">
        <div className="welcome">
          <h1>Welcome to MADARA</h1>
          <p>Your AI workspace. What would you like to create?</p>
        </div>

        <form
          className="chat-input"
          onSubmit={(e) => {
            e.preventDefault();
            if (!message.trim()) return;
            setMessage("");
          }}
        >
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask MADARA anything..."
          />
          <button type="submit" aria-label="Send message">
            <Send />
          </button>
        </form>
      </section>
    </main>
  );
}
