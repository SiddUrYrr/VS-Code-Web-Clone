import { useState, useRef, useEffect } from 'react';
import { useStore } from '@/store';
import { Sparkles, Send, X, User, Bot, Loader2 } from 'lucide-react';

export default function AIPanel() {
  const store = useStore();
  const aiMessages = useStore(s => s.aiMessages);
  const aiStreaming = useStore(s => s.aiStreaming);
  const aiStreamText = useStore(s => s.aiStreamText);
  const activeTab = useStore(s => s.openTabs.find(t => t.id === s.activeTabId));
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [aiMessages, aiStreamText]);

  const handleSend = () => {
    if (!input.trim()) return;
    store.sendAIMessage(input.trim());
    setInput('');
  };

  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{
        background: 'var(--bg-sidebar)',
        borderLeft: '1px solid var(--border-default)',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-3"
        style={{ height: 'var(--panel-header-height)', borderBottom: '1px solid var(--border-default)' }}
      >
        <div className="flex items-center gap-2">
          <Sparkles size={14} style={{ color: 'var(--accent-blue)' }} />
          <span className="text-xs font-semibold uppercase tracking-wide">AI Agent</span>
        </div>
        <button
          className="p-1 rounded hover:bg-white/10"
          onClick={() => store.toggleAIPanel()}
        >
          <X size={14} />
        </button>
      </div>

      {/* Context */}
      {activeTab && (
        <div
          className="px-3 py-1.5 text-xs border-b flex items-center gap-1"
          style={{ borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M3 3v10h10V3H3zm9 9H4V4h8v8z"/><path d="M6 6h4v1H6zM6 8h4v1H6z"/></svg>
          Using {activeTab.name} as context
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
        {aiMessages.length === 0 && !aiStreaming && (
          <div className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
            <Sparkles size={32} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm">Ask me to explain, generate, fix bugs, or write tests.</p>
            <p className="text-xs mt-1">I can use the currently open file as context.</p>
          </div>
        )}

        {aiMessages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div
              className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center"
              style={{
                background: msg.role === 'user' ? 'var(--accent-blue)' : 'var(--bg-active)',
              }}
            >
              {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
            </div>
            <div
              className="max-w-[85%] px-3 py-2 rounded-lg text-xs"
              style={{
                background: msg.role === 'user' ? 'var(--accent-blue)' : 'var(--bg-active)',
                color: 'var(--text-primary)',
              }}
            >
              <pre className="whitespace-pre-wrap font-sans">{msg.content}</pre>
            </div>
          </div>
        ))}

        {/* Streaming message */}
        {aiStreaming && aiStreamText && (
          <div className="flex gap-2">
            <div
              className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center"
              style={{ background: 'var(--bg-active)' }}
            >
              <Loader2 size={12} className="animate-spin" />
            </div>
            <div
              className="max-w-[85%] px-3 py-2 rounded-lg text-xs"
              style={{ background: 'var(--bg-active)', color: 'var(--text-primary)' }}
            >
              <pre className="whitespace-pre-wrap font-sans">{aiStreamText}</pre>
              <span className="inline-block w-1.5 h-3 ml-0.5 bg-current animate-pulse" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div
        className="p-2 border-t"
        style={{ borderColor: 'var(--border-default)' }}
      >
        <div className="flex items-center gap-2">
          <input
            className="flex-1 vscode-input text-xs"
            placeholder="Ask AI..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            disabled={aiStreaming}
          />
          <button
            className="p-1.5 rounded vscode-button"
            onClick={handleSend}
            disabled={aiStreaming || !input.trim()}
          >
            <Send size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}
