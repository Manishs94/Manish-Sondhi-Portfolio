import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Expand, MessageCircle, Minimize, RotateCcw, X } from 'lucide-react';
import { answerLocally, type AssistantLink } from '@/lib/local-responder';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  content: string;
  links?: AssistantLink[];
  suggestions?: string[];
}

// Set VITE_AI_CHAT_ENABLED=true (in Vercel env vars, then redeploy) to answer with Claude via /api/chat.
// Otherwise, or whenever the AI is unavailable, the assistant answers from the built-in responder.
const AI_CHAT_ENABLED = import.meta.env.VITE_AI_CHAT_ENABLED === 'true';
// Bumped when the assistant's voice changed, so old saved conversations don't linger.
const STORAGE_KEY = 'portfolio-assistant-v3';
const REQUEST_TIMEOUT_MS = 45_000;

const STARTERS = [
  'Give me a quick overview of your work',
  'What are your strongest case studies?',
  'What did you design for the VA?',
  'How do you design human-in-the-loop systems?',
  'What role are you looking for next?',
];

const greeting = (): Message => ({
  id: 'greeting',
  sender: 'ai',
  content: AI_CHAT_ENABLED
    ? "Hi, I'm Manish — or rather, an AI version of me that answers from my portfolio and resume. Ask me anything about my work: projects, decisions, how I'd approach a problem, or whether I'd fit a role you're hiring for. You can even paste a job description."
    : "Hi, I'm Manish — or rather, an AI version of me that answers from my portfolio and resume. Ask me about my experience, projects, or approach.",
  suggestions: STARTERS,
});

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const loadMessages = (): Message[] => {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    const parsed = saved ? (JSON.parse(saved) as Message[]) : null;
    if (Array.isArray(parsed) && parsed.length) return parsed;
  } catch {
    // Storage unavailable (private mode, blocked): start fresh.
  }
  return [greeting()];
};

// --- Lightweight formatting for answers: **bold**, [text](url), bare site paths and URLs as links,
// "- " / "• " / "1. " lists, and paragraphs. Unfinished markup mid-stream just shows as typed.
const INLINE_PATTERN =
  /\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<>()]+|(?<![\w/.])\/(?:work|case-study)\/[a-z0-9-]+(?:#[a-z0-9-]+)?|(?<![\w/.])\/(?:portfolio|experience|contact)(?:#[a-z0-9-]+)?(?![\w/]))/gi;

const linkClass = 'font-medium text-portfolio-accent underline underline-offset-2';

function SmartLink({ href, label, onNavigate }: { href: string; label?: string; onNavigate: () => void }) {
  if (href.startsWith('/')) {
    return (
      <Link to={href} onClick={onNavigate} className={linkClass}>
        {label ?? href}
      </Link>
    );
  }
  if (!/^https?:\/\//i.test(href)) return <>{label ?? href}</>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${linkClass} break-words`}>
      {label ?? href.replace(/^https?:\/\//, '').replace(/\/$/, '')}
    </a>
  );
}

function Inline({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_PATTERN)) {
    const start = match.index ?? 0;
    parts.push(text.slice(last, start));
    const [whole, bold, linkText, linkHref, bare] = match;
    if (bold) {
      parts.push(<strong key={start} className="font-semibold">{bold}</strong>);
    } else if (linkText && linkHref) {
      parts.push(<SmartLink key={start} href={linkHref} label={linkText} onNavigate={onNavigate} />);
    } else if (bare) {
      const trailing = bare.match(/[.,;:!?'")]+$/)?.[0] ?? '';
      parts.push(<SmartLink key={start} href={bare.slice(0, bare.length - trailing.length)} onNavigate={onNavigate} />);
      parts.push(trailing);
    }
    last = start + whole.length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

const BULLET = /^\s*(?:[-•*])\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;

function FormattedText({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const blocks: React.ReactNode[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(
        <p key={blocks.length}>
          {paragraph.map((line, i) => (
            <React.Fragment key={i}>
              {i > 0 && <br />}
              <Inline text={line} onNavigate={onNavigate} />
            </React.Fragment>
          ))}
        </p>
      );
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list) {
      const items = list.items.map((item, i) => (
        <li key={i}>
          <Inline text={item} onNavigate={onNavigate} />
        </li>
      ));
      blocks.push(
        list.ordered ? (
          <ol key={blocks.length} className="list-decimal space-y-1 pl-5">{items}</ol>
        ) : (
          <ul key={blocks.length} className="list-disc space-y-1 pl-5 marker:text-portfolio-accent">{items}</ul>
        )
      );
      list = null;
    }
  };

  for (const line of text.split('\n')) {
    const ordered = NUMBERED.test(line);
    if (BULLET.test(line) || ordered) {
      flushParagraph();
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [] };
      }
      list.items.push(line.replace(ordered ? NUMBERED : BULLET, ''));
    } else if (!line.trim()) {
      flushParagraph();
      flushList();
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();
  return <div className="space-y-3">{blocks}</div>;
}

export default function AIChatAgent() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<Message[]>(loadMessages);
  const [input, setInput] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Not persisting is fine.
    }
  }, [messages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isBusy]);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    setIsExpanded(false);
    launcherRef.current?.focus();
  };

  // On phones the panel covers the page, so following a link closes it.
  const onNavigate = () => {
    if (!window.matchMedia('(min-width: 640px)').matches) setIsOpen(false);
  };

  const updateMessage = (id: string, patch: (m: Message) => Message) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? patch(m) : m)));

  const answerFromBuiltIn = (id: string, question: string) => {
    const local = answerLocally(question);
    updateMessage(id, () => ({ id, sender: 'ai', ...local }));
  };

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || isBusy) return;

    const history = messages
      .filter((m) => m.id !== 'greeting' && m.content)
      .map((m) => ({ content: m.content, sender: m.sender }));
    const replyId = newId();
    setMessages((prev) => [
      ...prev,
      { id: newId(), sender: 'user', content: question },
      { id: replyId, sender: 'ai', content: '' },
    ]);
    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
    setIsBusy(true);

    if (!AI_CHAT_ENABLED) {
      // Brief pause so the reply doesn't appear before the question has rendered.
      await new Promise((r) => setTimeout(r, 350));
      answerFromBuiltIn(replyId, question);
      setIsBusy(false);
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    let received = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ message: question, history }),
      });
      if (!res.ok || !res.body || !res.headers.get('content-type')?.includes('text/plain')) {
        throw new Error(`AI unavailable (HTTP ${res.status})`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        received += decoder.decode(value, { stream: true });
        const snapshot = received;
        updateMessage(replyId, (m) => ({ ...m, content: snapshot }));
      }
      received += decoder.decode();
      if (!received.trim()) throw new Error('Empty AI response');
      updateMessage(replyId, (m) => ({ ...m, content: received.trim() }));
    } catch (err) {
      console.warn('Portfolio assistant: using built-in answers.', err);
      if (received.trim()) {
        updateMessage(replyId, (m) => ({ ...m, content: `${received.trim()}\n\n(The answer was cut off. Please try asking again.)` }));
      } else {
        answerFromBuiltIn(replyId, question);
      }
    } finally {
      clearTimeout(timeout);
      setIsBusy(false);
    }
  };

  const reset = () => {
    setMessages([greeting()]);
    setInput('');
    inputRef.current?.focus();
  };

  const lastMessage = messages[messages.length - 1];

  return (
    <div className="ai-chat-agent">
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Chat with Manish (AI)"
          className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-portfolio-accent text-white shadow-lg transition-shadow hover:shadow-xl focus-visible:ring-2 focus-visible:ring-portfolio-accent focus-visible:ring-offset-2"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-label="Chat with Manish (AI)"
          className={`fixed z-[60] flex flex-col overflow-hidden bg-white dark:bg-gray-900 shadow-2xl animate-in fade-in-0 slide-in-from-bottom-4 duration-200 inset-0 sm:inset-auto sm:rounded-2xl sm:border sm:border-gray-200 sm:dark:border-gray-700 ${
            isExpanded
              ? 'sm:top-6 sm:bottom-6 sm:left-1/2 sm:w-[min(760px,calc(100vw-3rem))] sm:-translate-x-1/2'
              : 'sm:bottom-5 sm:right-5 sm:h-[min(640px,calc(100vh-2.5rem))] sm:w-[400px]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
            <div className="min-w-0">
              <p className="font-display text-lg font-bold text-portfolio-text-dark dark:text-white leading-tight">Chat with Manish</p>
              <p className="text-xs text-portfolio-text-light dark:text-gray-400 truncate">An AI version of me, answering from my portfolio</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={reset}
                aria-label="Start a new conversation"
                title="New conversation"
                className="rounded-lg p-2 text-portfolio-text-light hover:bg-gray-100 hover:text-portfolio-text-dark dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsExpanded((v) => !v)}
                aria-label={isExpanded ? 'Shrink assistant' : 'Expand assistant'}
                title={isExpanded ? 'Shrink' : 'Expand'}
                className="hidden sm:block rounded-lg p-2 text-portfolio-text-light hover:bg-gray-100 hover:text-portfolio-text-dark dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
              >
                {isExpanded ? <Minimize className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={close}
                aria-label="Close assistant"
                title="Close"
                className="rounded-lg p-2 text-portfolio-text-light hover:bg-gray-100 hover:text-portfolio-text-dark dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Conversation */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4" aria-live="polite" aria-busy={isBusy}>
            {messages.map((m) =>
              m.sender === 'user' ? (
                <div key={m.id} className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-md bg-portfolio-accent px-4 py-2.5 text-sm text-white whitespace-pre-wrap">
                    {m.content}
                  </p>
                </div>
              ) : (
                <div key={m.id} className="max-w-[92%]">
                  {m.content ? (
                    <div className="rounded-2xl rounded-bl-md bg-gray-100 dark:bg-gray-800 px-4 py-3 text-sm leading-relaxed text-portfolio-text-dark dark:text-gray-100 break-words">
                      <FormattedText text={m.content} onNavigate={onNavigate} />
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md bg-gray-100 dark:bg-gray-800 px-4 py-3.5" aria-label="Assistant is typing">
                      <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.3s]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.15s]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce" />
                    </div>
                  )}

                  {m.links && m.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.links.map((l) =>
                        l.href.startsWith('/') ? (
                          <Link
                            key={l.href}
                            to={l.href}
                            onClick={onNavigate}
                            className="inline-flex items-center rounded-full border border-portfolio-accent/30 bg-white dark:bg-gray-900 px-3 py-1 text-xs font-medium text-portfolio-accent hover:border-portfolio-accent"
                          >
                            {l.label} →
                          </Link>
                        ) : (
                          <a
                            key={l.href}
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center rounded-full border border-portfolio-accent/30 bg-white dark:bg-gray-900 px-3 py-1 text-xs font-medium text-portfolio-accent hover:border-portfolio-accent"
                          >
                            {l.label} ↗
                          </a>
                        )
                      )}
                    </div>
                  )}

                  {/* Follow-up suggestions only on the latest answer */}
                  {m === lastMessage && !isBusy && m.suggestions && m.suggestions.length > 0 && (
                    <div className="mt-3 flex flex-col items-start gap-2">
                      {m.suggestions.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => send(s)}
                          className="rounded-xl border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-left text-sm text-portfolio-text-dark dark:text-gray-200 hover:border-portfolio-accent hover:text-portfolio-accent"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            )}
          </div>

          {/* Composer */}
          <form
            className="border-t border-gray-200 dark:border-gray-700 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <div className="flex items-end gap-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 pl-3 pr-1.5 py-1.5 focus-within:border-portfolio-accent">
              <label htmlFor="assistant-input" className="sr-only">
                Message Manish's AI
              </label>
              <textarea
                id="assistant-input"
                ref={inputRef}
                value={input}
                rows={1}
                onChange={(e) => {
                  setInput(e.target.value);
                  // Grow with the text, up to about six lines.
                  e.target.style.height = 'auto';
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 144)}px`;
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                placeholder="Ask me anything about my work…"
                maxLength={6000}
                className="min-w-0 flex-1 resize-none bg-transparent py-1 text-base sm:text-sm leading-6 text-portfolio-text-dark dark:text-white placeholder:text-gray-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isBusy || !input.trim()}
                aria-label="Send"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-portfolio-accent text-white disabled:opacity-40"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-gray-400">
              AI replies from my portfolio · <Link to="/contact" onClick={onNavigate} className="underline">Contact me directly</Link>
            </p>
          </form>
        </div>
      )}
    </div>
  );
}
