import React, { useState } from 'react';
import { Sparkles, Send, Bot, User, HelpCircle, Loader2 } from 'lucide-react';
import { AiMessage } from '../types';

interface AiAssistantProps {
  datasetInfo: any;
  modelMetrics: any;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({ datasetInfo, modelMetrics }) => {
  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: "👋 Hi! I'm Salvexia's AI Machine Learning & Data Science Mentor. Ask me any questions about single vs multiple linear regression, RMSE vs MAE, handling missing values, or scikit-learn best practices!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const sampleQuestions = [
    "Why did Multiple Linear Regression outperform Single Feature?",
    "Explain R² (R-squared) in simple terms.",
    "Why did we use median imputation instead of dropping missing rows?",
    "How does Ordinal Encoding affect regression coefficients?",
  ];

  const handleSendMessage = async (promptText?: string) => {
    const textToSend = promptText || inputPrompt;
    if (!textToSend.trim() || loading) return;

    const userMsg: AiMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!promptText) setInputPrompt('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          datasetInfo,
          modelMetrics,
        }),
      });

      const data = await response.json();
      const aiReplyText = data.text || "Sorry, I couldn't process that request right now.";

      const aiMsg: AiMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiReplyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.error("AI assistant call error:", err);
      const errorMsg: AiMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: "Error communicating with AI server. Please verify your GEMINI_API_KEY environment configuration.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center space-x-2">
          <span className="bg-sky-500/10 text-sky-400 text-xs font-bold px-2.5 py-1 rounded-md border border-sky-500/20">
            AI DATA SCIENCE MENTOR
          </span>
          <h2 className="text-xl font-bold text-white">Ask AI Questions About ML Models</h2>
        </div>
        <p className="text-sm text-slate-400 mt-1">
          Powered by Gemini AI. Get instant expert explanations on regression equations, metric interpretations, and scikit-learn code.
        </p>
      </div>

      {/* Suggested Questions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {sampleQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            className="text-left bg-[#1e293b] hover:bg-slate-800/80 border border-slate-800 hover:border-sky-500/30 p-3 rounded-xl text-xs text-slate-300 font-medium transition-all flex items-center justify-between cursor-pointer"
          >
            <span>{q}</span>
            <HelpCircle className="w-3.5 h-3.5 text-sky-400 shrink-0 ml-2" />
          </button>
        ))}
      </div>

      {/* Chat Conversation Box */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-4 flex flex-col h-[500px]">
        
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex space-x-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400 shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[80%] rounded-2xl p-4 text-xs space-y-1.5 leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-sky-500 text-slate-950 font-medium'
                    : 'bg-slate-900 text-slate-200 border border-slate-800'
                }`}
              >
                <div className="flex justify-between items-center text-[10px] opacity-70 mb-1">
                  <span className="font-bold">{msg.sender === 'user' ? 'You' : 'Salvexia AI Mentor'}</span>
                  <span>{msg.timestamp}</span>
                </div>
                <div className="whitespace-pre-wrap">{msg.text}</div>
              </div>

              {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center space-x-2 text-xs text-slate-400 italic bg-slate-900 p-3 rounded-xl border border-slate-800 w-fit">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
              <span>Salvexia AI is formulating explanation...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask a question about salary regression models, RMSE, R²..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500/50"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={loading || !inputPrompt.trim()}
            className="bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </div>

      </div>

    </div>
  );
};
