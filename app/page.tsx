'use client';

import { useChat } from 'ai/react';
import { useRef, useEffect, useState, ChangeEvent } from 'react';
import { Send, Image as ImageIcon, Loader2, X, Sparkles, User, CheckCircle2, BookOpen, FileText, Paperclip, Pencil, Check, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { Poll } from './components/GenerativeUI/Poll';

export default function Chat() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, setMessages } = useChat({
    api: '/api/chat',
    maxSteps: 5,
    onError: (err) => console.error('Chat error:', err),
  });
  const [visionLoading, setVisionLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string | null>(null);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const editTextareaRef = useRef<HTMLTextAreaElement>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const isDark = theme === 'dark';

  // Apply theme to body
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  // ── Theme-aware style tokens ─────────────────────────────
  const t = {
    // Header
    headerBorder: isDark ? 'border-white/10' : 'border-slate-200',
    headerIcon: isDark ? 'bg-white/10 border-white/20 shadow-black/20' : 'bg-white/60 border-slate-200 shadow-slate-200/50',
    headerIconColor: isDark ? 'text-white' : 'text-indigo-500',
    headerTitle: isDark ? 'text-white/90' : 'text-slate-800',
    headerSub: isDark ? 'text-white/50' : 'text-slate-400',
    // Toggle button
    toggleBg: isDark ? 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20 hover:text-white' : 'bg-white/70 border-slate-200 text-slate-500 hover:bg-white hover:text-slate-700',
    // Chat container
    chatBg: isDark
      ? 'bg-white/10 border border-white/20 backdrop-blur-3xl shadow-2xl shadow-black/50 ring-1 ring-white/5'
      : 'bg-slate-900/60 border border-slate-700/60 backdrop-blur-3xl shadow-2xl shadow-slate-900/30 ring-1 ring-slate-800/50',
    // Empty state
    emptyIcon: isDark ? 'bg-white/5 border-white/10' : 'bg-slate-900/60 border-slate-700/60 backdrop-blur-xl shadow-xl shadow-slate-900/30',
    emptyIconColor: isDark ? 'text-white/60' : 'text-slate-200',
    emptyTitle: isDark ? 'text-white/90' : 'text-slate-800 font-bold',
    emptySub: isDark ? 'text-white/50' : 'text-slate-600 font-medium',
    // Avatars
    assistantAvatar: isDark ? 'bg-black/50 border-white/10' : 'bg-slate-900/70 backdrop-blur-md border-slate-700/80 shadow-sm',
    assistantAvatarIcon: isDark ? 'text-white/90' : 'text-white',
    userAvatarIcon: 'text-white',
    // Message bubbles
    userBubble: 'bg-[#5b5bd6]/90 backdrop-blur-xl border border-[#5b5bd6]/50 text-white rounded-[28px] rounded-br-sm shadow-xl shadow-indigo-500/20 font-medium',
    assistantBubble: isDark
      ? 'bg-black/40 border border-white/10 text-white rounded-[28px] rounded-bl-sm shadow-lg backdrop-blur-xl'
      : 'bg-slate-900/70 border border-slate-700/60 text-white rounded-[28px] rounded-bl-sm shadow-xl shadow-slate-900/30 backdrop-blur-xl',
    // Prose
    prose: 'prose prose-invert max-w-none prose-p:text-white prose-p:my-0 prose-headings:text-white prose-strong:text-white prose-ul:text-white prose-li:text-white prose-a:text-blue-300 prose-code:text-blue-200 prose-code:bg-white/10 prose-code:px-1 prose-code:rounded prose-pre:bg-black/60 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-xl',
    // Tool invocations
    toolBg: isDark ? 'bg-white/[0.02] border-white/10' : 'bg-slate-50/80 border-slate-200',
    toolText: isDark ? 'text-white/50' : 'text-slate-500',
    toolStrong: isDark ? 'text-white/80' : 'text-slate-700',
    toolSnippet: isDark ? 'text-white/40' : 'text-slate-400',
    toolSpinner: isDark ? 'text-white/60' : 'text-slate-400',
    toolSpinnerText: isDark ? 'text-white/40' : 'text-slate-500',
    // Loading indicator
    loadingText: isDark ? 'text-white/40' : 'text-slate-400',
    loadingDot: isDark ? 'bg-white/40' : 'bg-slate-300',
    loadingAvatar: isDark ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200',
    loadingBubble: isDark
      ? 'bg-white/[0.04] border border-white/10 backdrop-blur-2xl shadow-2xl'
      : 'bg-white/50 border border-slate-200 backdrop-blur-2xl shadow-lg',
    // Edit UI
    editTextarea: isDark
      ? 'bg-[#5b5bd6]/30 border-[#5b5bd6]/60 text-white placeholder:text-white/40'
      : 'bg-indigo-50 border-indigo-200 text-slate-800 placeholder:text-slate-400',
    editCancel: isDark ? 'text-white/60 hover:text-white/90 hover:bg-white/10' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100',
    editBtn: isDark
      ? 'absolute -left-9 bg-white/5 border-white/10 text-white/0 group-hover/msg:text-white/60 hover:!text-white hover:!bg-white/15'
      : 'absolute -left-9 bg-slate-100 border-slate-200 text-slate-200 group-hover/msg:text-slate-400 hover:!text-slate-600 hover:!bg-slate-200',
    // Input area
    inputBar: isDark
      ? 'bg-white/[0.04] border-white/10 focus-within:border-white/20 focus-within:bg-white/[0.06]'
      : 'bg-slate-900/60 border-slate-700/60 backdrop-blur-2xl focus-within:border-slate-500 focus-within:bg-slate-900/80 shadow-xl shadow-slate-900/20',
    inputText: isDark ? 'text-white/90 placeholder:text-white/30' : 'text-white placeholder:text-slate-300 font-medium',
    inputAttach: isDark ? 'text-white/50 hover:text-white/90 hover:bg-white/10' : 'text-slate-300 hover:text-white hover:bg-slate-800/70',
    inputSend: isDark
      ? 'bg-white/10 border-white/20 text-white hover:bg-white/20'
      : 'bg-[#5b5bd6]/90 backdrop-blur-md border border-[#5b5bd6]/50 text-white hover:bg-[#5b5bd6] shadow-indigo-500/30',
    // Attachment menu
    attachMenu: isDark
      ? 'bg-white/[0.06] border-white/[0.15] shadow-black/40 ring-white/[0.08]'
      : 'bg-slate-900/80 backdrop-blur-3xl border-slate-700/80 shadow-xl shadow-slate-900/40 ring-slate-800',
    attachItem: isDark
      ? 'text-white/80 hover:text-white hover:bg-white/[0.08]'
      : 'text-slate-200 hover:text-white hover:bg-slate-800/80 font-medium',
    // File preview
    filePreview: isDark ? 'bg-[#0d1117]/80 border-white/20' : 'bg-slate-900/80 border-slate-700/60',
    fileName: isDark ? 'text-white/90' : 'text-white font-medium',
    fileSub: isDark ? 'text-white/50' : 'text-slate-300',
    fileClose: isDark ? 'text-white/60 hover:bg-white/10' : 'text-slate-300 hover:text-white hover:bg-slate-800/70',
    // Footer
    footer: isDark ? 'text-white/30' : 'text-slate-300',
    // Image border
    imgBorder: isDark ? 'border-white/20' : 'border-slate-200',
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => setFileDataUrl(reader.result as string);
      reader.readAsDataURL(selectedFile);
    }
    setShowAttachmentMenu(false);
  };

  const handlePdfUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    
    setIsUploadingPdf(true);
    setUploadStatus(null);
    setShowAttachmentMenu(false);
    
    const formData = new FormData();
    formData.append('file', selectedFile);
    
    try {
      const response = await fetch('/api/upload-pdf', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error || 'Failed to upload PDF');
      
      setUploadStatus({ message: `Successfully processed ${selectedFile.name}`, type: 'success' });
      // Auto-hide status after 5s
      setTimeout(() => setUploadStatus(null), 5000);
    } catch (err: any) {
      setUploadStatus({ message: err.message || 'Error processing PDF', type: 'error' });
    } finally {
      setIsUploadingPdf(false);
      if (pdfInputRef.current) pdfInputRef.current.value = '';
    }
  };

  const removeFile = () => {
    setFile(null);
    setFileDataUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── Message editing ──────────────────────────────────────
  const startEdit = (messageId: string, content: any) => {
    const text = typeof content === 'string'
      ? content
      : Array.isArray(content)
        ? content.filter((p: any) => p.type === 'text').map((p: any) => p.text).join('\n')
        : '';
    setEditingMessageId(messageId);
    setEditText(text);
    setTimeout(() => editTextareaRef.current?.focus(), 50);
  };

  const cancelEdit = () => {
    setEditingMessageId(null);
    setEditText('');
  };

  const submitEdit = async () => {
    if (!editingMessageId || !editText.trim()) return;
    const idx = messages.findIndex(m => m.id === editingMessageId);
    if (idx === -1) return;

    const prior = messages.slice(0, idx);
    const editedMsg = { ...messages[idx], content: editText.trim() };
    setMessages([...prior, editedMsg]);
    setEditingMessageId(null);
    setEditText('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...prior, editedMsg] }),
      });
      if (!res.ok || !res.body) return;

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = '';
      const assistantId = (Date.now() + 1).toString();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split('\n')) {
          if (line.startsWith('0:')) {
            try {
              const delta = JSON.parse(line.slice(2));
              assistantText += delta;
              setMessages([
                ...prior,
                editedMsg,
                { id: assistantId, role: 'assistant' as const, content: assistantText },
              ]);
            } catch {}
          }
        }
      }
    } catch (err) {
      console.error('Edit re-submit error:', err);
    }
  };

  const onSubmit = async (e?: React.FormEvent<HTMLFormElement> | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    const text = input?.trim();
    if (!text && !fileDataUrl) return;

    if (fileDataUrl) {
      const contentParts: any[] = [];
      if (text) contentParts.push({ type: 'text', text });
      contentParts.push({ type: 'image', image: fileDataUrl });

      const capturedDataUrl = fileDataUrl;
      removeFile();

      const textarea = formRef.current?.querySelector('textarea');
      if (textarea) {
        Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')
          ?.set?.call(textarea, '');
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      }

      const userMsg = { id: Date.now().toString(), role: 'user' as const, content: contentParts };
      const nextMessages = [...messages, userMsg];
      setMessages(nextMessages as any);

      setVisionLoading(true);
      try {
        const stripImagesFromHistory = (msgs: any[]) =>
          msgs.slice(0, -1).map((msg: any) => {
            if (msg.role === 'user' && Array.isArray(msg.content)) {
              const textParts = msg.content
                .map((p: any) => {
                  if (p.type === 'text') return p.text;
                  if (p.type === 'image') return '[Image]';
                  return '';
                })
                .filter(Boolean)
                .join(' ');
              return { ...msg, content: textParts || '[Image]' };
            }
            return msg;
          });

        const apiMessages = [
          ...stripImagesFromHistory(nextMessages),
          userMsg,
        ];

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: apiMessages }),
        });

        if (!res.ok || !res.body) {
          const errBody = await res.text().catch(() => 'unknown error');
          console.error('[Vision] Server error:', res.status, errBody);
          throw new Error(`Vision API error (${res.status}): ${errBody}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let assistantText = '';
        const assistantId = (Date.now() + 1).toString();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          for (const line of chunk.split('\n')) {
            if (line.startsWith('0:')) {
              try {
                const delta = JSON.parse(line.slice(2));
                assistantText += delta;
                setMessages([
                  ...nextMessages,
                  { id: assistantId, role: 'assistant' as const, content: assistantText },
                ] as any);
              } catch {}
            }
          }
        }
      } catch (err) {
        console.error('Vision error:', err);
      } finally {
        setVisionLoading(false);
      }
    } else {
      handleSubmit(e as React.FormEvent<HTMLFormElement>);
    }
  };

  // Renders a single message's content (handles string or multipart array)
  const renderContent = (m: any) => {
    const content = m.content;

    if (Array.isArray(content)) {
      return content.map((part: any, i: number) => {
        if (part.type === 'text' && part.text) {
          return (
            <div key={i} className={t.prose}>
              <ReactMarkdown>{part.text}</ReactMarkdown>
            </div>
          );
        }
        if (part.type === 'image' && part.image) {
          return (
            <img
              key={i}
              src={part.image}
              alt="Uploaded image"
              className={`max-w-[280px] rounded-2xl border ${t.imgBorder} object-cover shadow-lg mt-2`}
            />
          );
        }
        return null;
      });
    }

    if (typeof content === 'string' && content) {
      return (
        <div className={t.prose}>
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      );
    }

    return null;
  };

  const hasContent = (m: any) => {
    if (!m.content) return false;
    if (typeof m.content === 'string') return m.content.length > 0;
    if (Array.isArray(m.content)) return m.content.length > 0;
    return false;
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto p-4 md:p-8 font-sans transition-colors duration-500">

      {/* Header */}
      <header className={`flex items-center gap-3 mb-8 pb-4 border-b ${t.headerBorder} transition-colors duration-500`}>
        <div className={`w-10 h-10 rounded-xl border backdrop-blur-md flex items-center justify-center shadow-lg ${t.headerIcon} transition-colors duration-500`}>
          <Sparkles className={`w-5 h-5 ${t.headerIconColor} transition-colors duration-500`} />
        </div>
        <div className="flex-1">
          <h1 className={`text-lg font-semibold tracking-tight ${t.headerTitle} transition-colors duration-500`}>Glass-AI</h1>
          <p className={`text-[11px] font-medium tracking-wide uppercase ${t.headerSub} transition-colors duration-500`}>Glassmorphism UI</p>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className={`p-2.5 rounded-xl border backdrop-blur-md transition-all duration-500 ${t.toggleBg}`}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <AnimatePresence mode="wait">
            {isDark ? (
              <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.3 }}>
                <Sun className="w-4 h-4" />
              </motion.div>
            ) : (
              <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.3 }}>
                <Moon className="w-4 h-4" />
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </header>

      {/* Chat Container */}
      <div className={`flex-1 overflow-y-auto mb-6 scrollbar-hide space-y-8 transition-all duration-700 ease-out ${
        messages.length > 0
          ? `${t.chatBg} rounded-[32px] p-6`
          : 'pr-2'
      }`}>
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="h-full flex flex-col items-center justify-center text-center pt-10"
          >
            <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-6 border shadow-2xl backdrop-blur-md transition-colors duration-500 ${t.emptyIcon}`}>
              <Sparkles className={`w-8 h-8 ${t.emptyIconColor} transition-colors duration-500`} />
            </div>
            <h2 className={`text-3xl font-semibold mb-3 tracking-tight transition-colors duration-500 ${t.emptyTitle}`}>Glass-AI</h2>
            <p className={`text-sm max-w-sm leading-relaxed mt-2 transition-colors duration-500 ${t.emptySub}`}>
              Ask me anything — I can answer questions, analyze images, and search my knowledge base.
            </p>
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map(m => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 2.0, ease: [0.16, 1, 0.3, 1] }}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className={`flex items-end gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>

                {/* Avatar */}
                <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center mb-1 border backdrop-blur-md transition-colors duration-500 ${
                  m.role === 'user'
                    ? 'bg-[#5b5bd6] border-[#5b5bd6]'
                    : t.assistantAvatar
                }`}>
                  {m.role === 'user'
                    ? <User className={`w-3.5 h-3.5 ${t.userAvatarIcon}`} />
                    : <Sparkles className={`w-3.5 h-3.5 ${t.assistantAvatarIcon} transition-colors duration-500`} />}
                </div>

                {/* Bubble */}
                <div className="flex flex-col gap-2">
                  {hasContent(m) && (
                    <div className="relative group/msg">
                      {/* Edit button — user messages only */}
                      {m.role === 'user' && editingMessageId !== m.id && (
                        <button
                          type="button"
                          onClick={() => startEdit(m.id, m.content)}
                          className={`${t.editBtn} top-1/2 -translate-y-1/2 p-1.5 rounded-full border transition-all duration-200 opacity-0 group-hover/msg:opacity-100 backdrop-blur-sm`}
                          title="Edit message"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      )}

                      {editingMessageId === m.id ? (
                        <div className="flex flex-col gap-2 w-full min-w-[260px]">
                          <textarea
                            ref={editTextareaRef}
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitEdit(); }
                              if (e.key === 'Escape') cancelEdit();
                            }}
                            className={`w-full min-h-[52px] max-h-40 border text-[15px] leading-relaxed rounded-2xl px-5 py-3 resize-none outline-none focus:border-[#5b5bd6] transition-colors ${t.editTextarea}`}
                            rows={2}
                          />
                          <div className="flex items-center gap-2 justify-end">
                            <button
                              type="button"
                              onClick={cancelEdit}
                              className={`px-3 py-1.5 text-xs rounded-xl transition-all ${t.editCancel}`}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={submitEdit}
                              disabled={!editText.trim()}
                              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-[#5b5bd6] hover:bg-[#6b6be6] disabled:opacity-40 rounded-xl transition-all shadow-lg"
                            >
                              <Check className="w-3 h-3" />
                              Save & Resend
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className={`px-6 py-4 text-[15px] leading-relaxed shadow-lg backdrop-blur-md flex flex-col gap-3 transition-colors duration-500 ${
                          m.role === 'user' ? t.userBubble : t.assistantBubble
                        }`}>
                          {renderContent(m)}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tool Invocations */}
                  {m.toolInvocations?.map((toolInvocation) => {
                    const { toolName, toolCallId, state } = toolInvocation;

                    if (state === 'result') {
                      if (toolName === 'createPoll') {
                        return (
                          <div key={toolCallId} className="mt-2 w-full max-w-md">
                            <Poll {...(toolInvocation as any).result} />
                          </div>
                        );
                      }
                      if (toolName === 'getInformation') {
                        const results = (toolInvocation as any).result?.results || [];
                        return (
                          <div key={toolCallId} className={`mt-2 text-xs ${t.toolText} flex flex-col gap-1.5 p-3 rounded-xl border backdrop-blur-md shadow-lg transition-colors duration-500 ${t.toolBg}`}>
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-green-400 shrink-0" />
                              <span>Retrieved <strong className={t.toolStrong}>{results.length}</strong> sources from knowledge base</span>
                            </div>
                            {results.slice(0, 2).map((r: any, i: number) => (
                              <div key={i} className={`ml-5 truncate ${t.toolSnippet}`}>&ldquo;{r.content?.slice(0, 80)}...&rdquo;</div>
                            ))}
                          </div>
                        );
                      }
                    }

                    return (
                      <div key={toolCallId} className={`mt-2 text-xs ${t.toolSpinnerText} flex items-center gap-2 px-2 transition-colors duration-500`}>
                        <Loader2 className={`w-3.5 h-3.5 animate-spin ${t.toolSpinner}`} />
                        {toolName === 'getInformation' ? 'Searching knowledge base...' : 'Generating interface...'}
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {(isLoading || visionLoading) && messages[messages.length - 1]?.role === 'user' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className={`flex items-end gap-3 ${t.loadingText} transition-colors duration-500`}
          >
            <div className={`w-7 h-7 rounded-full flex items-center justify-center mb-1 border backdrop-blur-md transition-colors duration-500 ${t.loadingAvatar}`}>
              <Sparkles className={`w-3.5 h-3.5 ${t.loadingText}`} />
            </div>
            <div className={`flex gap-1.5 px-5 py-4 rounded-[28px] rounded-bl-sm transition-colors duration-500 ${t.loadingBubble}`}>
              {[0, 150, 300].map((delay, i) => (
                <span
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full animate-bounce ${t.loadingDot}`}
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Input Area */}
      <div className="relative">
        <AnimatePresence>
          {fileDataUrl && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className={`absolute bottom-full left-0 mb-4 ml-2 p-2 backdrop-blur-xl border rounded-2xl shadow-2xl flex items-center gap-3 transition-colors duration-500 ${t.filePreview}`}
            >
              <img src={fileDataUrl} alt="Upload preview" className={`h-14 w-14 object-cover rounded-xl border ${t.imgBorder}`} />
              <div className="flex flex-col pr-4">
                <span className={`text-[13px] font-medium truncate max-w-[150px] ${t.fileName}`}>{file?.name}</span>
                <span className={`text-[11px] ${t.fileSub}`}>Attached · Vision model will be used</span>
              </div>
              <button type="button" onClick={removeFile} className={`p-1.5 rounded-lg transition-colors mr-1 ${t.fileClose}`}>
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {uploadStatus && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
              className={`absolute bottom-full left-0 mb-4 ml-2 p-3 backdrop-blur-xl border rounded-2xl shadow-2xl flex items-center gap-3 ${
                uploadStatus.type === 'success' ? 'bg-green-500/20 border-green-500/30 text-green-200' : 'bg-red-500/20 border-red-500/30 text-red-200'
              }`}
            >
              <div className="flex flex-col pr-4">
                <span className="text-[13px] font-medium">{uploadStatus.message}</span>
                {uploadStatus.type === 'success' && <span className="text-[11px] opacity-70">Ready to answer questions about this PDF</span>}
              </div>
              <button type="button" onClick={() => setUploadStatus(null)} className="p-1.5 hover:bg-black/20 rounded-lg transition-colors mr-1">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <form
          ref={formRef}
          onSubmit={onSubmit}
          className={`relative flex items-end gap-2 border backdrop-blur-2xl rounded-[32px] p-2 shadow-2xl transition-all duration-700 ease-out ${t.inputBar}`}
        >
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            ref={pdfInputRef}
            onChange={handlePdfUpload}
          />

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
              className={`p-3.5 rounded-[24px] transition-colors shrink-0 flex items-center justify-center ${t.inputAttach}`}
              title="Attach File"
            >
              {isUploadingPdf ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
            </button>

            <AnimatePresence>
              {showAttachmentMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute bottom-full left-0 mb-2 w-52 border rounded-2xl shadow-2xl overflow-hidden backdrop-blur-2xl z-50 ring-1 transition-colors duration-500 ${t.attachMenu}`}
                >
                  <div className="flex flex-col p-1.5 gap-0.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm text-left ${t.attachItem}`}
                    >
                      <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-400/20 flex items-center justify-center">
                        <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
                      </div>
                      Upload Image
                    </button>
                    <button
                      type="button"
                      onClick={() => pdfInputRef.current?.click()}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm text-left ${t.attachItem}`}
                    >
                      <div className="w-7 h-7 rounded-lg bg-orange-500/15 border border-orange-400/20 flex items-center justify-center">
                        <FileText className="w-3.5 h-3.5 text-orange-400" />
                      </div>
                      Upload PDF
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <textarea
            className={`w-full max-h-32 min-h-[52px] bg-transparent border-0 outline-none resize-none py-3.5 px-2 text-[15px] transition-colors duration-500 ${t.inputText}`}
            placeholder={fileDataUrl ? 'Add a message about this image... (optional)' : 'Ask Glass-AI anything...'}
            rows={1}
            value={input}
            onChange={handleInputChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSubmit(e);
              }
            }}
          />

          <button
            type="submit"
            disabled={(!input?.trim() && !fileDataUrl) || isLoading || visionLoading}
            className={`p-3.5 border backdrop-blur-md disabled:opacity-30 disabled:cursor-not-allowed rounded-[24px] transition-all duration-500 shrink-0 shadow-lg ${t.inputSend}`}
          >
            {(isLoading || visionLoading) ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </form>
        <div className={`text-center mt-4 text-[11px] font-medium tracking-wide transition-colors duration-500 ${t.footer}`}>
          Glass-AI · RAG powered by Supabase pgvector · Vision by Groq Llama
        </div>
      </div>
    </div>
  );
}
