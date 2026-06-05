"use client";

import { useState } from "react";
import { MessageSquare, Send, User, Bot, X } from "lucide-react";
import { Card } from "@/components/ui/Layout";
import { cn } from "@/lib/utils";

export function SupportChat() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Hi Alex! I see you are returning your Premium Cotton Tee. How can I help?' }
    ]);
    const [input, setInput] = useState("");

    return (
        <div className="fixed bottom-6 right-24 z-50">
            {!isOpen ? (
                <button
                    onClick={() => setIsOpen(true)}
                    className="bg-white text-primary border border-border p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center relative"
                >
                    <MessageSquare className="w-6 h-6" />
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
                </button>
            ) : (
                <Card className="w-80 h-96 flex flex-col p-0 overflow-hidden shadow-2xl border-primary/20 animate-slide-up">
                    <div className="bg-primary p-4 text-white flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <Bot className="w-5 h-5" />
                            <div>
                                <p className="text-xs font-black uppercase">SwiftOS Assistant</p>
                                <p className="text-[10px] opacity-80">AI-Powered Support</p>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)}><X className="w-4 h-4" /></button>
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
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && input) {
                                    setMessages([...messages, { role: 'user', text: input }]);
                                    setInput("");
                                    setTimeout(() => {
                                        setMessages((prev) => [...prev, { role: 'bot', text: 'I have logged this in your Ticket #4452. An agent will join shortly.' }]);
                                    }, 1000);
                                }
                            }}
                        />
                        <button className="bg-primary text-white p-2 rounded-lg"><Send className="w-4 h-4" /></button>
                    </div>
                </Card>
            )}
        </div>
    );
}
