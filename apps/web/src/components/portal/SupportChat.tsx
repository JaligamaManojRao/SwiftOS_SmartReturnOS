"use client";

import { useState } from "react";
import { MessageSquare, Send, User, Bot, X } from "lucide-react";
import { Card } from "@/components/ui/Layout";
import { cn } from "@/lib/utils";

export function SupportChat() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', text: "Hi! I'm the SwiftOS assistant. How can I help with your return today?" }
    ]);
    const [input, setInput] = useState("");

    const send = () => {
        const text = input.trim();
        if (!text) return;
        setMessages((prev) => [...prev, { role: 'user', text }]);
        setInput("");
        setTimeout(() => {
            setMessages((prev) => [...prev, { role: 'bot', text: 'Thanks! I have logged this with our support team. An agent will join shortly.' }]);
        }, 800);
    };

    return (
        <div className="fixed bottom-6 right-24 z-50">
            {!isOpen ? (
                <button
                    onClick={() => setIsOpen(true)}
                    aria-label="Open support chat"
                    className="bg-white text-primary border border-border p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center relative"
                >
                    <MessageSquare className="w-6 h-6" />
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
                </button>
            ) : (
                <Card className="fixed inset-x-4 bottom-24 h-[26rem] max-h-[70vh] sm:static sm:inset-auto sm:w-80 sm:h-96 flex flex-col p-0 overflow-hidden shadow-2xl border-primary/20 animate-slide-up">
                    <div className="bg-primary p-4 text-white flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <Bot className="w-5 h-5" />
                            <div>
                                <p className="text-xs font-semibold">SwiftOS Assistant</p>
                                <p className="text-xs opacity-80">AI-Powered Support</p>
                            </div>
                        </div>
                        <button aria-label="Close chat" onClick={() => setIsOpen(false)}><X className="w-4 h-4" /></button>
                    </div>

                    <div className="flex-1 p-4 overflow-y-auto space-y-4">
                        {messages.map((m, i) => (
                            <div key={i} className={cn(
                                "max-w-[80%] p-3 rounded-2xl text-xs",
                                m.role === 'bot' ? "bg-neutral-100 mr-auto" : "bg-primary text-white ml-auto"
                            )}>
                                {m.text}
                            </div>
                        ))}
                    </div>

                    <div className="p-4 border-t border-border flex gap-2">
                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1 bg-neutral-50 text-xs p-2 rounded-lg outline-none"
                            aria-label="Message"
                            onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
                        />
                        <button aria-label="Send message" onClick={send} className="bg-primary text-white p-2 rounded-lg"><Send className="w-4 h-4" /></button>
                    </div>
                </Card>
            )}
        </div>
    );
}
