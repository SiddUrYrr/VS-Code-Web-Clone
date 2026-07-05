import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '@/store';
import type { TerminalLine, Terminal, FileNode } from '@/types';
import { Plus, X } from 'lucide-react';

// File system traversal helper
function findFileInFS(fs: FileNode, path: string): FileNode | null {
  if (fs.path === path) return fs;
  if (fs.children) {
    for (const child of fs.children) {
      const found = findFileInFS(child, path);
      if (found) return found;
    }
  }
  return null;
}

function getDirectoryContents(fs: FileNode, dirPath: string): string[] {
  const dir = findFileInFS(fs, dirPath);
  if (!dir || dir.type !== 'directory' || !dir.children) return [];
  return dir.children.map((c) => c.name);
}

function normalizePath(cwd: string, input: string): string {
  if (input.startsWith('/')) return input;
  if (cwd === '/') return '/' + input;
  return cwd + '/' + input;
}

export default function TerminalComponent() {
  const store = useStore();
  const terminals = useStore(s => s.terminals);
  const activeTerminalId = useStore(s => s.activeTerminalId);
  const fileSystem = useStore(s => s.fileSystem);
  const currentBranch = useStore(s => s.currentBranch);
  const gitCommits = useStore(s => s.gitCommits);
  const unstagedChanges = useStore(s => s.unstagedChanges);

  const terminal = terminals.find(t => t.id === activeTerminalId);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [terminal?.history, terminal?.claudeStreamText]);

  const executeCommand = (cmd: string) => {
    if (!terminal) return;
    const trimmed = cmd.trim();
    if (!trimmed) return;

    const cwd = terminal.currentDirectory;
    const args = trimmed.split(/\s+/);
    const command = args[0];

    const newLine: TerminalLine = { type: 'prompt', text: `user@vscode-web:${cwd}$ ${trimmed}` };
    const newHistory = [...terminal.history, newLine];

    const addOutput = (text: string, type: 'output' | 'error' = 'output') => {
      newHistory.push({ type, text });
    };

    switch (command) {
      case 'help':
        addOutput('Available commands:');
        addOutput('  help              Show this help message');
        addOutput('  ls [-la]          List files in current directory');
        addOutput('  cd <dir>          Change directory');
        addOutput('  cd ..             Go to parent directory');
        addOutput('  pwd               Print working directory');
        addOutput('  cat <file>        Display file contents');
        addOutput('  clear             Clear terminal screen');
        addOutput('  echo <text>       Print text');
        addOutput('  git status        Show git status');
        addOutput('  git log           Show commit history');
        addOutput('  git branch        List branches');
        addOutput('  npm run dev       Start dev server');
        addOutput('  npm install       Install dependencies');
        addOutput('  claude            Start Claude Code REPL');
        break;

      case 'ls': {
        const showAll = args.includes('-la') || args.includes('-a');
        const files = getDirectoryContents(fileSystem, cwd);
        if (files.length === 0) {
          addOutput('');
        } else {
          if (showAll) {
            addOutput(`total ${files.length}`);
            addOutput('drwxr-xr-x  1 user user 4096 Jan 01 00:00 .');
            addOutput('drwxr-xr-x  1 user user 4096 Jan 01 00:00 ..');
            files.forEach(f => {
              const node = findFileInFS(fileSystem, normalizePath(cwd, f));
              const isDir = node?.type === 'directory';
              addOutput(`${isDir ? 'drwxr-xr-x' : '-rw-r--r--'}  1 user user ${isDir ? 4096 : (node?.content?.length || 0)} Jan 01 00:00 ${f}`);
            });
          } else {
            addOutput(files.join('  '));
          }
        }
        break;
      }

      case 'cd': {
        const target = args[1] || '/';
        if (target === '..') {
          if (cwd === '/') {
            addOutput('', 'output');
          } else {
            const parent = cwd.substring(0, cwd.lastIndexOf('/')) || '/';
            store.updateTerminal(terminal.id, { currentDirectory: parent });
          }
        } else {
          const fullPath = normalizePath(cwd, target);
          const node = findFileInFS(fileSystem, fullPath);
          if (node && node.type === 'directory') {
            store.updateTerminal(terminal.id, { currentDirectory: fullPath });
          } else {
            addOutput(`bash: cd: ${target}: No such file or directory`, 'error');
          }
        }
        break;
      }

      case 'pwd':
        addOutput(cwd);
        break;

      case 'cat': {
        const target = args[1];
        if (!target) {
          addOutput('cat: missing file operand', 'error');
        } else {
          const fullPath = normalizePath(cwd, target);
          const node = findFileInFS(fileSystem, fullPath);
          if (node && node.type === 'file' && node.content) {
            addOutput(node.content);
          } else {
            addOutput(`cat: ${target}: No such file or directory`, 'error');
          }
        }
        break;
      }

      case 'clear':
        store.updateTerminal(terminal.id, { history: [] });
        return;

      case 'echo':
        addOutput(args.slice(1).join(' '));
        break;

      case 'git': {
        const sub = args[1];
        switch (sub) {
          case 'status':
            addOutput(`On branch ${currentBranch}`);
            if (unstagedChanges.length > 0) {
              addOutput('Changes not staged for commit:');
              unstagedChanges.forEach(c => addOutput(`  modified: ${c.path}`));
            } else {
              addOutput('nothing to commit, working tree clean');
            }
            break;
          case 'log':
            gitCommits.slice(0, 10).forEach(c => {
              addOutput(`${c.hash} ${c.message} (${c.author}, ${c.date})`);
            });
            break;
          case 'branch':
            store.branches.forEach(b => {
              addOutput(b === currentBranch ? `* ${b}` : `  ${b}`);
            });
            break;
          default:
            addOutput(`git: '${sub}' is not a git command. See 'git --help'.`, 'error');
        }
        break;
      }

      case 'npm': {
        const sub = args[1];
        if (sub === 'run' && args[2] === 'dev') {
          addOutput('> vscode-web-clone@1.0.0 dev');
          addOutput('> vite');
          addOutput('');
          addOutput('  VITE v5.0.8  ready in 312 ms');
          addOutput('');
          addOutput('  ➜  Local:   http://localhost:3000/');
          addOutput('  ➜  Network: http://192.168.1.100:3000/');
          addOutput('  ➜  press h + enter to show help');
        } else if (sub === 'install') {
          addOutput('npm install');
          addOutput('added 142 packages, and audited 143 packages in 2s');
          addOutput('');
          addOutput('found 0 vulnerabilities');
        } else {
          addOutput(`npm ERR! Missing script: "${args[2] || ''}"`, 'error');
        }
        break;
      }

      case 'claude':
        store.updateTerminal(terminal.id, {
          history: [
            ...newHistory,
            { type: 'claude', text: '\u272B Claude Code v2.6.0' },
            { type: 'claude', text: cwd },
            { type: 'claude', text: '' },
          ],
          isClaudeMode: true,
        });
        return;

      default:
        addOutput(`command not found: ${command}`, 'error');
    }

    // Update command history
    const newCmdHistory = [...terminal.commandHistory, trimmed];
    store.updateTerminal(terminal.id, {
      history: newHistory,
      commandHistory: newCmdHistory,
      commandHistoryIndex: -1,
    });
  };

  const handleClaudeInput = (msg: string) => {
    if (!terminal) return;

    if (msg === '/exit') {
      store.updateTerminal(terminal.id, {
        history: [...terminal.history, { type: 'claude', text: `\u272B Goodbye!` }],
        isClaudeMode: false,
      });
      return;
    }

    if (msg === '/clear') {
      store.updateTerminal(terminal.id, { history: [] });
      return;
    }

    if (msg === '/help') {
      const helpLines: TerminalLine[] = [
        { type: 'claude', text: 'Available commands:' },
        { type: 'claude', text: '  /help    Show this help' },
        { type: 'claude', text: '  /clear   Clear conversation' },
        { type: 'claude', text: '  /status  Show model status' },
        { type: 'claude', text: '  /model   List available models' },
        { type: 'claude', text: '  /exit    Exit Claude REPL' },
      ];
      store.updateTerminal(terminal.id, {
        history: [...terminal.history, { type: 'claude', text: `\u003e ${msg}` }, ...helpLines],
      });
      return;
    }

    if (msg === '/status') {
      const statusLines: TerminalLine[] = [
        { type: 'claude', text: `\u003e ${msg}` },
        { type: 'claude', text: 'Model: claude-opus-4-7' },
        { type: 'claude', text: 'Context: 1.2k / 1M tokens' },
        { type: 'claude', text: 'Status: ready' },
      ];
      store.updateTerminal(terminal.id, { history: [...terminal.history, ...statusLines] });
      return;
    }

    if (msg === '/model') {
      const modelLines: TerminalLine[] = [
        { type: 'claude', text: `\u003e ${msg}` },
        { type: 'claude', text: 'Available models:' },
        { type: 'claude', text: '  claude-opus-4-7' },
        { type: 'claude', text: '  claude-sonnet-4-7' },
        { type: 'claude', text: '  claude-haiku-4-7' },
      ];
      store.updateTerminal(terminal.id, { history: [...terminal.history, ...modelLines] });
      return;
    }

    // Start streaming response
    const userLine: TerminalLine = { type: 'claude', text: `\u003e ${msg}` };
    store.updateTerminal(terminal.id, {
      history: [...terminal.history, userLine],
      claudeStreaming: true,
      claudeStreamText: '',
    });

    // Simulate streaming with tool calls
    const responses = [
      { text: "I'll help you with that. ", delay: 400 },
      { text: "Let me analyze the code... ", delay: 600 },
      { text: "\n", delay: 300 },
      { text: "\u25CF Read(src/App.tsx)\n", delay: 500, isTool: true },
      { text: "Looking at your App.tsx, I can see the issue. ", delay: 800 },
      { text: "The component looks good overall. ", delay: 500 },
      { text: "\n\u25CF Edit(src/App.tsx)\n", delay: 600, isTool: true },
      { text: "```diff\n", delay: 200 },
      { text: "-  const [count, setCount] = useState(0);\n", delay: 300 },
      { text: "+  const [count, setCount] = useState<number>(0);\n", delay: 300 },
      { text: "```\n", delay: 200 },
      { text: "I've added the type annotation. ", delay: 500 },
      { text: "Is there anything else you'd like me to help with?", delay: 400 },
    ];

    let fullText = '';
    let idx = 0;

    const streamNext = () => {
      if (idx >= responses.length) {
        const allTerminals = useStore.getState().terminals;
        const currentTerm = allTerminals.find((t: Terminal) => t.id === terminal.id);
        store.updateTerminal(terminal.id, {
          history: [
            ...(currentTerm?.history || []),
            { type: 'claude', text: fullText },
          ],
          claudeStreaming: false,
          claudeStreamText: '',
        });
        return;
      }

      const resp = responses[idx];
      fullText += resp.text;
      store.updateTerminal(terminal.id, { claudeStreamText: fullText });
      idx++;
      setTimeout(streamNext, resp.delay);
    };

    setTimeout(streamNext, 300);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!terminal) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      if (input.trim()) {
        if (terminal.isClaudeMode) {
          handleClaudeInput(input.trim());
        } else {
          executeCommand(input.trim());
        }
      } else {
        // Empty enter - just show prompt
        if (!terminal.isClaudeMode) {
          store.updateTerminal(terminal.id, {
            history: [...terminal.history, { type: 'prompt', text: `user@vscode-web:${terminal.currentDirectory}$ ` }],
          });
        } else {
          store.updateTerminal(terminal.id, {
            history: [...terminal.history, { type: 'claude', text: '>' }],
          });
        }
      }
      setInput('');
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const newIndex = terminal.commandHistoryIndex + 1;
      if (newIndex < terminal.commandHistory.length) {
        const cmd = terminal.commandHistory[terminal.commandHistory.length - 1 - newIndex];
        setInput(cmd || '');
        store.updateTerminal(terminal.id, { commandHistoryIndex: newIndex });
      }
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const newIndex = terminal.commandHistoryIndex - 1;
      if (newIndex >= 0) {
        const cmd = terminal.commandHistory[terminal.commandHistory.length - 1 - newIndex];
        setInput(cmd || '');
        store.updateTerminal(terminal.id, { commandHistoryIndex: newIndex });
      } else {
        setInput('');
        store.updateTerminal(terminal.id, { commandHistoryIndex: -1 });
      }
    }

    // Ctrl+C to interrupt
    if (e.key === 'c' && e.ctrlKey && terminal.isClaudeMode && terminal.claudeStreaming) {
      store.updateTerminal(terminal.id, {
        claudeStreaming: false,
        history: [...terminal.history, { type: 'claude', text: '^C' }, { type: 'claude', text: 'Interrupted' }],
      });
    }
  };

  if (!terminal) return null;

  return (
    <div className="flex flex-col h-full">
      {/* Terminal tabs */}
      <div
        className="flex items-center gap-0.5 px-1"
        style={{ height: 28, borderBottom: '1px solid var(--border-default)' }}
      >
        {terminals.map(t => (
          <button
            key={t.id}
            className="flex items-center gap-1 px-2 py-0.5 text-xs rounded cursor-pointer"
            style={{
              background: t.id === activeTerminalId ? 'var(--bg-active)' : 'transparent',
              color: t.id === activeTerminalId ? 'var(--text-active)' : 'var(--text-secondary)',
            }}
            onClick={() => store.setActiveTerminal(t.id)}
          >
            <span>{t.name}</span>
            {terminals.length > 1 && (
              <span
                className="ml-1 hover:bg-white/20 rounded p-0.5"
                onClick={(e) => { e.stopPropagation(); store.removeTerminal(t.id); }}
              >
                <X size={10} />
              </span>
            )}
          </button>
        ))}
        <button
          className="p-0.5 rounded hover:bg-white/10 ml-1"
          onClick={() => store.addTerminal()}
        >
          <Plus size={12} />
        </button>
      </div>

      {/* Terminal content */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-2 font-mono text-xs"
        style={{ color: 'var(--text-primary)', fontSize: 13, lineHeight: '20px' }}
      >
        {/* Welcome line */}
        {terminal.history.length === 0 && !terminal.isClaudeMode && (
          <div style={{ color: 'var(--text-muted)' }}>
            Welcome to VS Code Web Clone Terminal. Type `help` for available commands.
          </div>
        )}

        {/* History lines */}
        {terminal.history.map((line, i) => {
          if (line.type === 'prompt') {
            return <div key={i}><span className="terminal-prompt">{line.text}</span></div>;
          }
          if (line.type === 'error') {
            return <div key={i} className="terminal-error">{line.text}</div>;
          }
          if (line.type === 'claude') {
            // Check if it contains tool calls
            const toolMatch = line.text.match(/\u25CF (Read|Bash|Edit)\(([^)]+)\)/);
            if (toolMatch) {
              return (
                <div key={i} className="my-1">
                  <div
                    className="flex items-center gap-1 cursor-pointer select-none"
                    style={{ color: 'var(--accent-blue)' }}
                  >
                    <span>{'\u25CF'} {toolMatch[1]}({toolMatch[2]})</span>
                  </div>
                </div>
              );
            }
            // Diff highlighting
            if (line.text.startsWith('-')) {
              return <div key={i} style={{ color: '#f44336' }}>{line.text}</div>;
            }
            if (line.text.startsWith('+')) {
              return <div key={i} style={{ color: '#89d185' }}>{line.text}</div>;
            }
            return <div key={i} style={{ color: 'var(--text-primary)' }}>{line.text}</div>;
          }
          return <div key={i}>{line.text}</div>;
        })}

        {/* Streaming text */}
        {terminal.claudeStreaming && terminal.claudeStreamText && (
          <div style={{ color: 'var(--text-primary)' }}>
            {terminal.claudeStreamText}
            <span className="terminal-cursor" />
          </div>
        )}

        {/* Status line during Claude streaming */}
        {terminal.isClaudeMode && terminal.claudeStreaming && (
          <div className="mt-1" style={{ color: 'var(--text-muted)', fontSize: 11 }}>
            claude-opus-4-7 {'\u00B7'} context 1.2k/1M {'\u00B7'} {'\u2303'}C to interrupt
          </div>
        )}

        {/* Input prompt */}
        {!terminal.claudeStreaming && (
          <div className="flex items-center mt-1">
            {terminal.isClaudeMode ? (
              <span style={{ color: 'var(--accent-blue)', marginRight: 6 }}>&gt;</span>
            ) : (
              <span className="terminal-prompt" style={{ marginRight: 4 }}>
                user@vscode-web:{terminal.currentDirectory}$
              </span>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent outline-none"
              style={{ color: 'var(--text-primary)', caretColor: 'var(--text-primary)', fontSize: 13, fontFamily: 'inherit' }}
              autoFocus
              spellCheck={false}
            />
          </div>
        )}
      </div>
    </div>
  );
}
