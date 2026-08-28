import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  Loader2, 
  RefreshCw, 
  X,
  FileText
} from 'lucide-react';
import { aiApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useKnowledge } from '../../context/KnowledgeContext';
import { ClassificationBadge } from '../common/ClassificationBadge';

export const AiChatAssistant = ({ isStandalone = false }) => {
  const { isAiAssistantOpen, setIsAiAssistantOpen } = useKnowledge();
  const { role, user } = useAuth();
  
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello ${user?.name ? user.name.split(' ')[0] : 'there'}! I am your **Enterprise AI Knowledge Assistant**.\n\nI can answer questions regarding our system architecture, interactive APIs, SOP workflows, and technical manuals with verified source citations.`,
      citations: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);

  const samplePrompts = [
    'How do I execute a zero-downtime deployment rollback?',
    'How do I authenticate API calls to the Payment Gateway?',
    'What are our Zero-Trust MFA hardware key requirements?',
    'Where and how often are Kubernetes disaster backups created?'
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const question = textToSend || input;
    if (!question.trim() || loading) return;

    const userMessage = {
      id: 'user-' + Date.now(),
      sender: 'user',
      text: question
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await aiApi.askAssistant(question);
      const assistantMessage = {
        id: 'bot-' + Date.now(),
        sender: 'assistant',
        text: res.data.answer,
        citations: res.data.citations || [],
        model: res.data.model
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: 'error-' + Date.now(),
          sender: 'assistant',
          text: `⚠️ An error occurred while querying the knowledge base: ${err.message}`,
          citations: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // If floating drawer mode and closed, don't render
  if (!isStandalone && !isAiAssistantOpen) return null;

  const containerClasses = isStandalone
    ? 'w-full max-w-5xl mx-auto h-[calc(100vh-8rem)] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden'
    : 'fixed bottom-4 right-4 z-40 w-full max-w-lg h-[620px] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-5 duration-200';

  return (
    <div className={containerClasses}>
      
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 bg-gradient-to-r from-brand-600 to-indigo-600 text-white">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-white/15 backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-sky-200 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-sm leading-tight flex items-center gap-2">
              Enterprise Knowledge Assistant
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/20 text-white">
                RAG Engine
              </span>
            </h3>
            <p className="text-[11px] text-white/80">
              Role: <span className="capitalize font-semibold">{role}</span> • Grounded with Source Citations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setMessages([messages[0]])}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white/80 hover:text-white"
            title="Clear Chat"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          {!isStandalone && (
            <button
              onClick={() => setIsAiAssistantOpen(false)}
              className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white/80 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/50">
        {messages.map((msg) => {
          const isBot = msg.sender === 'assistant';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isBot ? 'items-start' : 'items-start flex-row-reverse'}`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs shadow-xs ${
                  isBot
                    ? 'bg-brand-600 text-white'
                    : 'bg-indigo-600 text-white'
                }`}
              >
                {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm space-y-2 shadow-xs ${
                  isBot
                    ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                    : 'bg-brand-600 text-white'
                }`}
              >
                <div className="prose dark:prose-invert prose-xs max-w-none leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                    {msg.text}
                  </ReactMarkdown>
                </div>

                {/* Citations List if present */}
                {isBot && msg.citations && msg.citations.length > 0 && (
                  <div className="pt-2.5 mt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
                    <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      <span>Verified Sources & Citations</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {msg.citations.map((cite, idx) => (
                        <Link
                          key={idx}
                          to={`/documents/${cite.id}`}
                          className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-brand-50 dark:hover:bg-brand-950/40 border border-slate-200/80 dark:border-slate-700/60 transition-colors group"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-brand-100 dark:bg-brand-900/60 text-brand-700 dark:text-brand-300">
                              Doc {cite.sourceNumber}
                            </span>
                            <span className="font-medium text-slate-800 dark:text-slate-200 truncate group-hover:text-brand-600 dark:group-hover:text-brand-400">
                              {cite.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <ClassificationBadge classification={cite.classification} size="sm" />
                            <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-brand-500" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom action bar */}
                {isBot && (
                  <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                    <span>{msg.model || 'Enterprise AI'}</span>
                    <button
                      onClick={() => copyToClipboard(msg.text, msg.id)}
                      className="flex items-center gap-1 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                      title="Copy message"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" />
                          <span className="text-emerald-500">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2.5 text-xs text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl w-fit shadow-xs animate-pulse">
            <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />
            <span>Consulting enterprise documents & synthesizing answer...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      {messages.length <= 2 && (
        <div className="px-4 py-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 overflow-x-auto flex gap-2 text-xs">
          {samplePrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              className="flex-shrink-0 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-950/40 hover:text-brand-600 dark:hover:text-brand-400 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Box */}
      <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a technical or procedural question..."
            disabled={loading}
            className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/50 border border-transparent focus:border-brand-500 transition-all"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="p-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white shadow-sm transition-colors flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
};
