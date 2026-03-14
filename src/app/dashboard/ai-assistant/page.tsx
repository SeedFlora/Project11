"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bot,
  FileText,
  Landmark,
  Send,
  Shield,
  User,
} from "lucide-react";

type Message = {
  id: number;
  type: "user" | "ai";
  content: string;
  timestamp: string;
  model?: string;
  citations?: Array<{ id: string; title: string; source: string }>;
};

const quickActions = [
  "Bagaimana cara meningkatkan kepatuhan wajib pajak restoran?",
  "Indikator apa yang menunjukkan risiko kebocoran pajak daerah?",
  "Bagaimana menyusun publikasi cashflow pajak yang mudah dipahami warga?",
  "Langkah audit awal bila ada selisih setoran pajak dengan mutasi bank?",
];

const nowTime = () =>
  new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      type: "ai",
      content:
        "SIKAPDA Policy AI aktif. Saya hanya menjawab topik pajak dan pendapatan daerah. Pertanyaan di luar domain akan ditolak.",
      timestamp: nowTime(),
      model: "policy-guard",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const askPolicyAI = async (message: string) => {
    const history = messages.map((msg) => ({
      role: msg.type === "user" ? "user" : "assistant",
      content: msg.content,
    }));

    const response = await fetch("/api/policy-ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        history,
      }),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload?.error || "Gagal menghubungi Policy AI");
    }

    return (await response.json()) as {
      answer: string;
      inDomain: boolean;
      model: string;
      citations: Array<{ id: string; title: string; source: string }>;
    };
  };

  const handleSendMessage = async (customMessage?: string) => {
    const raw = customMessage ?? inputMessage;
    const message = raw.trim();
    if (!message || isTyping) {
      return;
    }

    const userMessage: Message = {
      id: messages.length + 1,
      type: "user",
      content: message,
      timestamp: nowTime(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setErrorMessage(null);
    setIsTyping(true);

    try {
      const payload = await askPolicyAI(message);
      const aiMessage: Message = {
        id: messages.length + 2,
        type: "ai",
        content: payload.answer,
        timestamp: nowTime(),
        model: payload.model,
        citations: payload.citations,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      const fallback: Message = {
        id: messages.length + 2,
        type: "ai",
        content:
          "Terjadi kendala saat memproses pertanyaan. Coba lagi, atau pastikan Ollama lokal aktif dan model sudah terpasang.",
        timestamp: nowTime(),
        model: "error",
      };
      setMessages((prev) => [...prev, fallback]);
      setErrorMessage(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Asisten Kebijakan Pajak</h1>
        <p className="mt-1 text-sm text-slate-500">
          Domain terbatas: pajak, retribusi, kepatuhan, dan tata kelola
          pendapatan daerah.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="bg-white rounded-lg shadow border border-slate-200 h-[620px] flex flex-col">
            <div className="flex items-center p-4 border-b border-slate-200 bg-bi-50">
              <div className="w-10 h-10 bg-bi-700 rounded-full flex items-center justify-center">
                <Bot className="h-6 w-6 text-white" />
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-semibold text-slate-900">
                  SIKAPDA Policy AI
                </h3>
                <p className="text-sm text-slate-600">Online • Respons cepat</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.type === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div className="max-w-xs lg:max-w-2xl">
                    <div className="flex items-start gap-2">
                      {message.type === "ai" && (
                        <div className="w-8 h-8 rounded-full bg-bi-100 flex items-center justify-center mt-1">
                          <Bot className="h-4 w-4 text-bi-700" />
                        </div>
                      )}

                      <div
                        className={`px-4 py-3 rounded-lg ${
                          message.type === "user"
                            ? "bg-bi-700 text-white"
                            : "bg-slate-100 text-slate-900"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        <div className="mt-2 flex items-center gap-2 text-xs">
                          <span
                            className={
                              message.type === "user"
                                ? "text-bi-100"
                                : "text-slate-500"
                            }
                          >
                            {message.timestamp}
                          </span>
                          {message.model && message.type === "ai" && (
                            <span className="px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
                              model: {message.model}
                            </span>
                          )}
                        </div>

                        {message.citations && message.citations.length > 0 && (
                          <div className="mt-3 border-t border-slate-200 pt-2">
                            <p className="text-xs text-slate-500 mb-1">Referensi RAG:</p>
                            <div className="space-y-1">
                              {message.citations.map((item) => (
                                <p key={item.id} className="text-xs text-slate-600">
                                  [{item.id}] {item.title}
                                </p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {message.type === "user" && (
                        <div className="w-8 h-8 rounded-full bg-bi-100 flex items-center justify-center mt-1">
                          <User className="h-4 w-4 text-bi-700" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center bg-slate-100 rounded-lg px-4 py-2 w-fit">
                  <Bot className="h-4 w-4 text-bi-700 mr-2" />
                  <span className="text-sm text-slate-600">Sedang memproses...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-slate-200 p-4">
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(event) => setInputMessage(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      handleSendMessage();
                    }
                  }}
                  placeholder="Tanya soal pajak daerah..."
                  className="flex-1 border border-slate-300 rounded-lg px-4 py-2 focus:ring-bi-600 focus:border-bi-600"
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputMessage.trim() || isTyping}
                  className="bg-bi-700 hover:bg-bi-800 disabled:bg-slate-300 text-white p-2 rounded-lg"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-lg shadow border border-slate-200 p-5">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Pertanyaan Cepat</h3>
            <div className="space-y-3">
              {quickActions.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(prompt)}
                  className="w-full text-left p-3 border border-slate-200 rounded-lg hover:border-bi-400 hover:bg-bi-50 text-sm text-slate-700"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow border border-slate-200 p-5 space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">Kebijakan Jawaban</h3>
            <div className="flex items-start text-sm text-slate-700">
              <Landmark className="h-4 w-4 mr-2 mt-0.5 text-bi-700" />
              Hanya topik pajak dan pendapatan daerah.
            </div>
            <div className="flex items-start text-sm text-slate-700">
              <Shield className="h-4 w-4 mr-2 mt-0.5 text-bi-700" />
              Pertanyaan di luar domain akan ditolak otomatis.
            </div>
            <div className="flex items-start text-sm text-slate-700">
              <FileText className="h-4 w-4 mr-2 mt-0.5 text-bi-700" />
              Jawaban disertai referensi chunk RAG.
            </div>
            {errorMessage && (
              <div className="flex items-start text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md p-2">
                <AlertCircle className="h-4 w-4 mr-2 mt-0.5" />
                {errorMessage}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
