import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, FileText, ChevronRight, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/shared/Card';
import { Badge } from '../components/shared/Badge';
import { Spinner } from '../components/shared/Spinner';
import { cn } from '../components/shared/Card';

export default function Copilot() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello. I am your Industrial Knowledge Copilot. I have access to SOPs, maintenance history, compliance standards, and incident reports. How can I assist you today?',
      sources: []
    }
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsStreaming(true);

    // Placeholder for assistant response
    setMessages(prev => [...prev, { role: 'assistant', content: '', sources: [] }]);

    try {
      const response = await fetch('/api/copilot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: userMessage.content,
          history: messages.map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (!response.ok) throw new Error('Network response was not ok');

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');

      let currentContent = '';
      let currentSources = [];

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.replace('data: ', '');
            if (!dataStr) continue;
            
            try {
              const data = JSON.parse(dataStr);
              
              if (data.type === 'sources') {
                currentSources = data.sources;
                setMessages(prev => {
                  const newMsgs = [...prev];
                  newMsgs[newMsgs.length - 1].sources = currentSources;
                  return newMsgs;
                });
              } else if (data.type === 'token') {
                currentContent += data.text;
                setMessages(prev => {
                  const newMsgs = [...prev];
                  newMsgs[newMsgs.length - 1].content = currentContent;
                  return newMsgs;
                });
              } else if (data.type === 'done') {
                setIsStreaming(false);
              }
            } catch (err) {
              console.error("Parse error", err);
            }
          }
        }
      }
    } catch (error) {
      console.error("Stream error", error);
      setMessages(prev => {
        const newMsgs = [...prev];
        newMsgs[newMsgs.length - 1].content = "Connection error. Please try again.";
        return newMsgs;
      });
    } finally {
      setIsStreaming(false);
    }
  };

  const formatContent = (content) => {
    return content.split('\n').map((line, i) => {
      if (line.includes('⚠ Safety Note')) {
        return <div key={i} className="my-2 p-3 bg-danger/10 border border-danger/30 rounded-lg flex items-start text-danger"><ShieldAlert className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" /><span>{line.replace('⚠ Safety Note:', '').replace('⚠ Safety Note', '')}</span></div>;
      }
      if (line.startsWith('- ')) {
        return <li key={i} className="ml-4 list-disc my-1">{line.substring(2)}</li>;
      }
      // Highlight source citations [Source N]
      const parts = line.split(/(\[Source \d+\])/g);
      return (
        <p key={i} className="my-2">
          {parts.map((part, j) => {
            if (part.match(/\[Source \d+\]/)) {
              return <span key={j} className="inline-flex items-center justify-center bg-primary/20 text-primary border border-primary/30 text-[10px] px-1.5 py-0.5 rounded ml-1 cursor-pointer hover:bg-primary/30 transition-colors">{part}</span>;
            }
            return <span key={j}>{part}</span>;
          })}
        </p>
      );
    });
  };

  return (
    <div className="h-full flex flex-col max-w-5xl mx-auto">
      <div className="mb-4">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-primary">Expert Knowledge Copilot</h1>
        <p className="text-sm text-textMuted mt-1">Ask questions across SOPs, work orders, compliance standards, and incidents.</p>
      </div>

      <Card className="flex-1 flex flex-col mb-4 overflow-hidden shadow-glass border-border/50 bg-surface/40 backdrop-blur-xl">
        <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
          {messages.map((msg, index) => (
            <div 
              key={index} 
              className={cn(
                "flex max-w-[85%] animate-in fade-in slide-in-from-bottom-2 duration-300",
                msg.role === 'user' ? "ml-auto" : "mr-auto"
              )}
            >
              {msg.role === 'assistant' && (
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 mr-3 flex-shrink-0 mt-1">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
              )}
              
              <div className="flex flex-col">
                <div 
                  className={cn(
                    "px-4 py-3 rounded-2xl",
                    msg.role === 'user' 
                      ? "bg-primary text-white rounded-br-none shadow-[0_0_15px_rgba(59,130,246,0.3)]" 
                      : "bg-surfaceLight/80 border border-border text-textMain rounded-bl-none shadow-sm"
                  )}
                >
                  {msg.role === 'assistant' && !msg.content && isStreaming ? (
                    <div className="flex items-center space-x-2 h-6">
                      <div className="w-2 h-2 rounded-full bg-primary animate-bounce"></div>
                      <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-75"></div>
                      <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-150"></div>
                    </div>
                  ) : (
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                      {msg.role === 'assistant' ? formatContent(msg.content) : msg.content}
                    </div>
                  )}
                </div>
                
                {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {msg.sources.map((src, i) => (
                      <div key={i} className="flex items-center bg-surfaceLight border border-border rounded text-xs px-2 py-1 max-w-[200px]">
                        <FileText className="h-3 w-3 text-textMuted mr-1.5 flex-shrink-0" />
                        <span className="truncate text-textMuted hover:text-primary cursor-pointer transition-colors" title={src.filename}>
                          [Source {src.index}] {src.filename}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="h-8 w-8 rounded-full bg-surfaceLight flex items-center justify-center border border-border ml-3 flex-shrink-0 mt-1">
                  <User className="h-4 w-4 text-textMuted" />
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-surfaceLight/50 border-t border-border">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isStreaming}
              placeholder="E.g., What is the startup procedure for Boiler B-201?"
              className="w-full bg-surface border border-border rounded-xl pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all disabled:opacity-50 text-textMain placeholder:text-textMuted"
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isStreaming}
              className="absolute right-2 h-8 w-8 bg-primary hover:bg-primaryHover text-white rounded-lg flex items-center justify-center transition-colors disabled:opacity-50 disabled:hover:bg-primary"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          <div className="mt-2 flex items-center justify-center text-xs text-textMuted">
            <ShieldAlert className="h-3 w-3 mr-1 text-primary" />
            AI-generated advice must be verified against official procedures before execution.
          </div>
        </div>
      </Card>
    </div>
  );
}
