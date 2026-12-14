import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Maximize2,
  Minus,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import {
  getGuideResponse,
  GUIDE_QUICK_QUESTIONS,
  GUIDE_WELCOME_MESSAGE,
  type GuideReply,
} from '../../domain/guideEngine.ts';
import { JiraiyaMascotArt } from '../naruto/JiraiyaMascotArt.tsx';
import { SharinganMark } from '../naruto/SharinganMark.tsx';

interface ChatMessage {
  id: string;
  sender: 'guide' | 'user';
  text: string;
  timestamp: number;
  actionLabel?: string;
  actionRoute?: GuideReply['actionRoute'];
}

function createWelcomeMessage(now = Date.now()): ChatMessage {
  return {
    id: `guide-welcome-${now}`,
    sender: 'guide',
    text: GUIDE_WELCOME_MESSAGE,
    timestamp: now,
  };
}

function formatMessageTime(timestamp: number): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function SkillSwapGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createWelcomeMessage(),
  ]);
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);
  const msgCounterRef = useRef(1);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }
  }, [isOpen, isMinimized, messages, isTyping]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      inputRef.current?.focus();
    }
  }, [isOpen, isMinimized]);

  const clearPendingTimer = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
  };

  const handleStartOver = () => {
    clearPendingTimer();
    setIsTyping(false);
    setDraft('');
    setMessages([createWelcomeMessage()]);
    if (isOpen && !isMinimized) {
      inputRef.current?.focus();
    }
  };

  const submitQuestion = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    clearPendingTimer();
    const now = Date.now();
    msgCounterRef.current += 1;
    const userMsg: ChatMessage = {
      id: `user-${now}-${msgCounterRef.current}`,
      sender: 'user',
      text: trimmed,
      timestamp: now,
    };

    setMessages((prev) => [...prev, userMsg]);
    setDraft('');

    const reply = getGuideResponse(trimmed);
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const appendGuideReply = () => {
      const replyTime = Date.now();
      msgCounterRef.current += 1;
      const guideMsg: ChatMessage = {
        id: `guide-${replyTime}-${msgCounterRef.current}`,
        sender: 'guide',
        text: reply.text,
        timestamp: replyTime,
        actionLabel: reply.actionLabel,
        actionRoute: reply.actionRoute,
      };
      setMessages((prev) => [...prev, guideMsg]);
      setIsTyping(false);
    };

    if (prefersReduced || typeof window === 'undefined') {
      appendGuideReply();
      return;
    }

    setIsTyping(true);
    replyTimerRef.current = window.setTimeout(() => {
      replyTimerRef.current = null;
      appendGuideReply();
    }, 260);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitQuestion(draft);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const hasUserMessages = messages.some((m) => m.sender === 'user');

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          aria-expanded={false}
          aria-label="Open Jiraiya Sensei SkillSwap Guide"
          className="group inline-flex items-center gap-2.5 rounded-full border border-[#F97316]/50 bg-[#151C2B]/95 py-1.5 pr-4 pl-1.5 text-sm font-semibold text-[#F8FAFC] shadow-[0_8px_28px_rgba(99,102,241,0.35)] backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:border-[#38BDF8]/70 hover:shadow-[0_10px_30px_rgba(56,189,248,0.4)] active:scale-[0.98]"
        >
          <span className="animate-mascot-idle inline-flex">
            <JiraiyaMascotArt size={38} />
          </span>
          <span className="text-left">
            <span className="block text-xs leading-tight font-bold text-[#F8FAFC]">
              Jiraiya Sensei
            </span>
            <span className="block text-[10px] font-medium text-amber-300/90">
              SkillSwap Guide
            </span>
          </span>
        </button>
      ) : isMinimized ? (
        <div
          role="region"
          aria-label="Jiraiya Sensei chat minimized"
          className="animate-modal-enter flex items-center gap-2 rounded-full border border-indigo-400/40 bg-[#151C2B]/95 py-1.5 pr-2 pl-2 text-[#F8FAFC] shadow-xl backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="flex items-center gap-2 text-left text-xs font-semibold text-[#F8FAFC] hover:text-[#38BDF8]"
            aria-label="Restore Jiraiya Sensei chat"
          >
            <JiraiyaMascotArt size={30} />
            <span>Jiraiya Sensei</span>
          </button>
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            aria-label="Expand chat"
            className="rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close chat"
            className="rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <section
          role="dialog"
          aria-label="Jiraiya Sensei SkillSwap Guide chat"
          className="animate-modal-enter flex max-h-[min(560px,calc(100dvh-6rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-indigo-400/35 bg-white text-slate-900 shadow-[0_20px_50px_rgba(16,24,39,0.55)] sm:w-[375px]"
        >
          {/* Cinematic Header */}
          <header className="flex items-center justify-between gap-2 border-b border-slate-800 bg-gradient-to-r from-[#101827] via-[#151C2B] to-[#1E1B4B] px-4 py-3 text-[#F8FAFC]">
            <div className="flex min-w-0 items-center gap-2.5">
              <JiraiyaMascotArt size={38} />
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold text-[#F8FAFC]">
                  Jiraiya Sensei
                </h2>
                <p className="text-[11px] font-medium text-[#38BDF8]">
                  Your SkillSwap Guide
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleStartOver}
                title="Clear chat"
                aria-label="Clear chat and start over"
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                title="Minimize chat"
                aria-label="Minimize chat"
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                aria-label="Close chat"
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div
            className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] px-4 py-3.5"
            aria-live="polite"
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                      isUser
                        ? 'rounded-br-sm bg-indigo-600 text-white'
                        : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    {!isUser && msg.actionRoute && msg.actionLabel ? (
                      <Link
                        to={msg.actionRoute}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        <span>{msg.actionLabel}</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    ) : null}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-slate-400">
                    {isUser ? 'You' : 'Jiraiya Sensei'} ·{' '}
                    {formatMessageTime(msg.timestamp)}
                  </span>
                </div>
              );
            })}

            {isTyping ? (
              <div className="flex items-start">
                <div
                  aria-label="Jiraiya Sensei is thinking"
                  className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600 shadow-2xs"
                >
                  <SharinganMark size={15} spin="fast" />
                  <span>Thinking...</span>
                </div>
              </div>
            ) : null}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions & Start Over */}
          <div className="border-t border-slate-200 bg-white px-3.5 py-2.5">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-500">
                Quick questions
              </span>
              {hasUserMessages ? (
                <button
                  type="button"
                  onClick={handleStartOver}
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Start over
                </button>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GUIDE_QUICK_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => submitQuestion(question)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-all duration-150 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 active:scale-[0.98]"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitQuestion(draft);
            }}
            className="flex items-end gap-2 border-t border-slate-200 bg-white p-3"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Jiraiya Sensei about SkillSwap..."
              aria-label="Ask Jiraiya Sensei a question"
              className="max-h-24 min-h-[38px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={draft.trim().length === 0}
              aria-label="Send message"
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-2xs transition-all duration-150 hover:bg-indigo-700 active:scale-[0.96] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
