import { Fragment, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  Eraser,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Square,
  Terminal,
  Trash2,
  User,
} from 'lucide-react';
import type { ChatMessageItem, ChatSessionItem } from '../types/site';

interface AiChatSectionProps {
  ownerName: string;
}

const STORAGE_KEY = 'sa_ai_sessions_v1';

const STARTER_PROMPTS = [
  {
    title: 'About SECRET AGENT',
    prompt: 'Tell me about SECRET AGENT, his philosophy, and his interests.',
  },
  {
    title: 'Dark Anime Picks',
    prompt: 'Recommend 3 atmospheric dark anime series with great cinematography and strategy.',
  },
  {
    title: 'Cyber UI Direction',
    prompt: 'Give me design principles for crafting a matte black and crimson cyber operations interface.',
  },
  {
    title: 'Focus & Discipline',
    prompt: 'Build a sharp evening routine for learning programming and staying disciplined.',
  },
];

function createEmptySession(mode: 'balanced' | 'strategic' | 'creative' = 'balanced'): ChatSessionItem {
  return {
    id:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `chat-${Date.now().toString(36)}`,
    title: 'New Session',
    mode,
    messages: [],
    updatedAt: new Date().toISOString(),
  };
}

function loadSavedSessions(): ChatSessionItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [createEmptySession()];
    const parsed = JSON.parse(raw) as ChatSessionItem[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [createEmptySession()];
    }
    return parsed;
  } catch {
    return [createEmptySession()];
  }
}

function renderInlineMarkdown(text: string) {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded border border-white/10 bg-[#050507] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--empire-accent-light)]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

function FormattedMessage({ text }: { text: string }) {
  const blocks = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="flex flex-col gap-2.5 text-sm leading-relaxed text-slate-200">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
          return (
            <pre
              key={bIdx}
              className="overflow-x-auto rounded-lg border border-white/10 bg-[#050507] p-3.5 font-mono text-xs leading-relaxed text-slate-200"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        return (
          <div key={bIdx} className="flex flex-col gap-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lIdx} className="h-1" />;

              if (/^[-*]\s+/.test(trimmed)) {
                return (
                  <div key={lIdx} className="flex items-start gap-2.5 pl-1">
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: 'var(--empire-accent-light)' }}
                      className="mt-2 h-1 w-1 shrink-0 rounded-none"
                    />
                    <span>{renderInlineMarkdown(trimmed.replace(/^[-*]\s+/, ''))}</span>
                  </div>
                );
              }

              if (/^\d+\.\s+/.test(trimmed)) {
                const numMatch = /^(\d+\.)\s+(.*)$/.exec(trimmed);
                if (numMatch) {
                  return (
                    <div key={lIdx} className="flex items-start gap-2 pl-1">
                      <span className="font-mono text-xs font-semibold text-[var(--empire-accent-light)] mt-0.5 tabular-nums">
                        {numMatch[1]}
                      </span>
                      <span>{renderInlineMarkdown(numMatch[2])}</span>
                    </div>
                  );
                }
              }

              if (/^#{1,3}\s+/.test(trimmed)) {
                return (
                  <p key={lIdx} className="font-display text-sm font-semibold tracking-wide text-white pt-1">
                    {renderInlineMarkdown(trimmed.replace(/^#{1,3}\s+/, ''))}
                  </p>
                );
              }

              return <p key={lIdx}>{renderInlineMarkdown(trimmed)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export function AiChatSection({ ownerName }: AiChatSectionProps) {
  const [sessions, setSessions] = useState<ChatSessionItem[]>(() => loadSavedSessions());
  const [activeId, setActiveId] = useState<string>(() => {
    const loaded = loadSavedSessions();
    return loaded[0]?.id ?? '';
  });
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const activeSession =
    sessions.find((s) => s.id === activeId) || sessions[0] || createEmptySession();

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 12)));
    } catch {
      // Ignore storage quota errors
    }
  }, [sessions]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [activeSession.messages.length, isStreaming]);

  const updateActiveSession = (updater: (session: ChatSessionItem) => ChatSessionItem) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? updater(s) : s))
    );
  };

  const handleNewChat = () => {
    if (isStreaming) {
      abortRef.current?.abort();
      setIsStreaming(false);
    }
    const fresh = createEmptySession(activeSession.mode);
    setSessions((prev) => [fresh, ...prev].slice(0, 12));
    setActiveId(fresh.id);
    setInput('');
    setLastFailedPrompt(null);
  };

  const handleClearChat = () => {
    if (isStreaming) {
      abortRef.current?.abort();
      setIsStreaming(false);
    }
    updateActiveSession((s) => ({
      ...s,
      title: 'New Session',
      messages: [],
      updatedAt: new Date().toISOString(),
    }));
    setLastFailedPrompt(null);
  };

  const handleDeleteSession = (sessionId: string) => {
    if (sessions.length <= 1) {
      handleClearChat();
      return;
    }
    const remaining = sessions.filter((s) => s.id !== sessionId);
    setSessions(remaining);
    if (activeId === sessionId && remaining[0]) {
      setActiveId(remaining[0].id);
    }
  };

  const handleCopy = async (msgId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleStopStreaming = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;

    setLastFailedPrompt(null);
    setInput('');

    const userMsg: ChatMessageItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const assistantMsgId = `a-${Date.now()}`;
    const placeholderAssistant: ChatMessageItem = {
      id: assistantMsgId,
      role: 'model',
      text: '',
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...activeSession.messages.filter((m) => !m.error), userMsg];
    const nextTitle =
      activeSession.messages.length === 0
        ? trimmed.slice(0, 36) + (trimmed.length > 36 ? '...' : '')
        : activeSession.title;

    updateActiveSession((s) => ({
      ...s,
      title: nextTitle,
      messages: [...nextHistory, placeholderAssistant],
      updatedAt: new Date().toISOString(),
    }));

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: activeSession.mode,
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      if (!response.ok) {
        const errPayload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errPayload.error || `Request failed (${response.status})`);
      }

      if (!response.body) {
        throw new Error('Streaming response body unavailable.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const ev of events) {
          const lines = ev.split('\n');
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const rawJson = line.slice(6).trim();
            if (!rawJson) continue;
            const parsed = JSON.parse(rawJson) as {
              text?: string;
              done?: boolean;
              error?: string;
            };
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.text) {
              accumulated += parsed.text;
              updateActiveSession((s) => ({
                ...s,
                messages: s.messages.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: accumulated } : m
                ),
                updatedAt: new Date().toISOString(),
              }));
            }
          }
        }
      }

      if (!accumulated.trim()) {
        throw new Error('The AI model returned an empty response. Please try again.');
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        updateActiveSession((s) => ({
          ...s,
          messages: s.messages.filter(
            (m) => !(m.id === assistantMsgId && !m.text.trim())
          ),
        }));
        return;
      }

      const errorMessage =
        err instanceof Error ? err.message : 'Unable to connect to the AI service.';
      setLastFailedPrompt(trimmed);
      updateActiveSession((s) => ({
        ...s,
        messages: s.messages.map((m) =>
          m.id === assistantMsgId
            ? { ...m, text: errorMessage, error: true }
            : m
        ),
      }));
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendPrompt(input);
    }
  };

  return (
    <section
      id="ai-chat"
      className="relative z-20 mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32"
    >
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mb-12 flex flex-col gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <p className="font-mono text-xs tracking-[0.24em] text-[var(--empire-accent-light)]">
            02. NEURAL TERMINAL
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-wide text-white text-balance">
            AI Chat
          </h2>
        </div>
        <p className="max-w-md text-sm sm:text-base leading-relaxed text-slate-400">
          Live encrypted conversation channel. Query {ownerName}&apos;s profile, strategy, code, or anime intel.
        </p>
      </motion.div>

      {/* Matte Charcoal Console Container */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="cyber-panel cyber-reticle grid grid-cols-1 overflow-hidden rounded-xl lg:grid-cols-[276px_1fr]"
      >
        {/* Left Operations Rail */}
        <aside className="flex flex-col justify-between border-b border-white/10 bg-[#07080A] p-5 lg:border-b-0 lg:border-r">
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1">
              <button
                type="button"
                onClick={handleNewChat}
                style={{
                  borderColor: 'rgba(var(--empire-accent-rgb), 0.55)',
                }}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border bg-[#13080A] px-4 py-2.5 font-mono text-xs font-medium text-white transition-all hover:bg-[#1B0A0D] whitespace-nowrap cursor-pointer"
              >
                <MessageSquarePlus className="h-4 w-4 text-[var(--empire-accent-light)]" />
                <span>New Chat</span>
              </button>

              <button
                type="button"
                onClick={handleClearChat}
                disabled={activeSession.messages.length === 0}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#0C0D11] px-4 py-2.5 font-mono text-xs text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:opacity-40 whitespace-nowrap cursor-pointer"
              >
                <Eraser className="h-4 w-4 text-slate-400" />
                <span>Clear Chat</span>
              </button>
            </div>

            <div>
              <p className="mb-2 font-mono text-[11px] tracking-[0.16em] text-slate-400">
                RESPONSE MODE
              </p>
              <div
                role="group"
                aria-label="AI response style"
                className="grid grid-cols-3 gap-1 rounded-lg border border-white/10 bg-[#050507] p-1"
              >
                {(['balanced', 'strategic', 'creative'] as const).map((modeKey) => {
                  const active = activeSession.mode === modeKey;
                  return (
                    <button
                      key={modeKey}
                      type="button"
                      onClick={() =>
                        updateActiveSession((s) => ({ ...s, mode: modeKey }))
                      }
                      style={
                        active
                          ? { backgroundColor: 'rgba(var(--empire-accent-soft-rgb), 0.25)' }
                          : undefined
                      }
                      className={`rounded-md py-1.5 font-mono text-[11px] capitalize transition-colors cursor-pointer ${
                        active ? 'text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {modeKey}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="hidden lg:flex flex-col gap-2">
              <p className="font-mono text-[11px] tracking-[0.16em] text-slate-400">
                SAVED SESSIONS
              </p>
              <div className="flex max-h-[260px] flex-col gap-1 overflow-y-auto pr-1">
                {sessions.map((sess) => {
                  const selected = sess.id === activeSession.id;
                  return (
                    <div
                      key={sess.id}
                      className={`group flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                        selected
                          ? 'border-red-500/35 bg-[#120A0C] text-white'
                          : 'border-transparent bg-transparent text-slate-400 hover:bg-white/[0.03] hover:text-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveId(sess.id)}
                        className="flex-1 truncate text-left cursor-pointer"
                      >
                        {sess.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSession(sess.id)}
                        aria-label={`Delete ${sess.title}`}
                        className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="hidden lg:block border-t border-white/10 pt-4 font-mono text-[11px] leading-relaxed text-slate-500">
            Session history stored locally in browser.
          </div>
        </aside>

        {/* Main Terminal Viewport */}
        <div className="flex h-[560px] sm:h-[600px] flex-col bg-[#090A0D]">
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#07080B] px-5 py-3.5 sm:px-7">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-500/35 bg-[#13080A] text-[var(--empire-accent-light)]">
                <Terminal className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {activeSession.title}
                </p>
                <p className="font-mono text-[11px] text-slate-400 uppercase tracking-wider tabular-nums">
                  {activeSession.mode} · {activeSession.messages.length} msgs
                </p>
              </div>
            </div>

            {isStreaming && (
              <button
                type="button"
                onClick={handleStopStreaming}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-red-500/45 bg-[#19090B] px-3 py-1.5 font-mono text-xs text-red-200 hover:bg-[#240B0E] cursor-pointer shrink-0"
              >
                <Square className="h-3 w-3 fill-current" />
                <span>Stop</span>
              </button>
            )}
          </div>

          {/* Message Feed */}
          <div
            ref={scrollContainerRef}
            className="cyber-data-grid flex-1 overflow-y-auto px-5 py-6 sm:px-7"
          >
            {activeSession.messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl border border-red-500/35 bg-[#12080A] text-[var(--empire-accent-light)]">
                  <Bot className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-white">
                  Ready for Input
                </h3>
                <p className="mt-2 max-w-md text-xs sm:text-sm text-slate-400">
                  Enter a prompt or select a quick directive below to start a live session.
                </p>

                <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                  {STARTER_PROMPTS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => sendPrompt(item.prompt)}
                      className="group rounded-lg border border-white/10 bg-[#0B0C10]/95 p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-red-500/45 hover:bg-[#110C0E] cursor-pointer"
                    >
                      <p className="font-mono text-xs font-medium text-white group-hover:text-[var(--empire-accent-light)] transition-colors">
                        {item.title}
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">
                        {item.prompt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {activeSession.messages.map((msg, idx) => {
                  const isUser = msg.role === 'user';
                  const isCurrentlyStreaming =
                    isStreaming &&
                    idx === activeSession.messages.length - 1 &&
                    !isUser;

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18 }}
                      className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser && (
                        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-500/35 bg-[#13080A] text-[var(--empire-accent-light)]">
                          {msg.error ? (
                            <AlertCircle className="h-4 w-4 text-red-400" />
                          ) : (
                            <Bot className="h-4 w-4" />
                          )}
                        </div>
                      )}

                      <div
                        className={`group relative max-w-[85%] sm:max-w-[78%] rounded-xl px-4 py-3.5 ${
                          isUser
                            ? 'border border-red-500/40 bg-[#17090C] text-white'
                            : msg.error
                            ? 'border border-red-500/50 bg-[#1C080B] text-red-200'
                            : 'border border-white/10 bg-[#0D0E13] text-slate-200'
                        }`}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-white">
                            {msg.text}
                          </p>
                        ) : msg.error ? (
                          <div className="flex flex-col gap-3">
                            <p className="text-xs sm:text-sm leading-relaxed text-red-200">
                              {msg.text}
                            </p>
                            {lastFailedPrompt && (
                              <button
                                type="button"
                                onClick={() => sendPrompt(lastFailedPrompt)}
                                className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-red-500/40 bg-[#250A0E] px-3 py-1.5 font-mono text-xs text-white hover:bg-[#320D12] cursor-pointer"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Retry</span>
                              </button>
                            )}
                          </div>
                        ) : msg.text ? (
                          <div>
                            <FormattedMessage text={msg.text} />
                            {isCurrentlyStreaming && (
                              <span
                                aria-hidden="true"
                                style={{ backgroundColor: 'var(--empire-accent-light)' }}
                                className="mt-1 inline-block h-4 w-1.5 animate-pulse align-middle"
                              />
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 py-1.5">
                            <span className="h-2 w-2 rounded-sm bg-red-500/80 animate-bounce [animation-delay:-0.2s]" />
                            <span className="h-2 w-2 rounded-sm bg-red-500/80 animate-bounce [animation-delay:-0.1s]" />
                            <span className="h-2 w-2 rounded-sm bg-red-500/80 animate-bounce" />
                          </div>
                        )}

                        {!isUser && !msg.error && msg.text && !isCurrentlyStreaming && (
                          <div className="mt-2.5 flex items-center justify-between border-t border-white/5 pt-2 font-mono text-[11px] text-slate-500">
                            <span className="tabular-nums">
                              {new Date(msg.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.text)}
                              className="inline-flex items-center gap-1 text-slate-400 hover:text-white cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-400" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>

                      {isUser && (
                        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#111217] text-slate-300">
                          <User className="h-4 w-4" />
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-white/10 bg-[#07080A] p-4 sm:px-6"
          >
            <div className="flex items-end gap-3 rounded-lg border border-white/12 bg-[#050507] p-2 focus-within:border-[var(--empire-accent)] transition-colors">
              <span
                aria-hidden="true"
                className="hidden sm:inline-block self-center pl-2 font-mono text-xs text-red-500"
              >
                &gt;
              </span>
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type message... (Enter to send, Shift+Enter for new line)"
                aria-label="Message AI assistant"
                className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isStreaming || !input.trim()}
                style={{ backgroundColor: 'var(--empire-accent)' }}
                aria-label="Send message"
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-4 font-mono text-xs font-medium text-white transition-all hover:brightness-115 disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </section>
  );
}
