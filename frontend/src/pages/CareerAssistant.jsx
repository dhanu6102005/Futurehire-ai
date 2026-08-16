import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Send, Sparkles, MessageSquare, Trash2, ArrowRight } from 'lucide-react';

const CareerAssistant = () => {
  const { apiFetch } = useAuth();
  
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: "Hi there! I am your FutureHire AI Career Coach. I can help you review your resume, discover matching job roles, plan learning paths to bridge skill gaps, or prepare for technical interviews. What can I help you with today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const quickChips = [
    "How can I improve my resume?",
    "Which job roles suit me?",
    "What backend skills should I learn?",
    "How should I prepare for coding interviews?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const msgText = textToSend || input;
    if (!msgText.trim()) return;

    if (!textToSend) setInput('');

    // Append User message
    setMessages(prev => [...prev, { sender: 'user', text: msgText }]);
    setLoading(true);

    try {
      const response = await apiFetch('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: msgText })
      });

      if (response && response.response) {
        setMessages(prev => [...prev, { sender: 'assistant', text: response.response }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'assistant', text: "I'm sorry, I encountered a temporary connection issue. Please check that the Spring Boot server is running and try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        sender: 'assistant',
        text: "Hi there! I am your FutureHire AI Career Coach. How can I help you with your career path today?"
      }
    ]);
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>AI Career Assistant</h1>
          <p>Get instant coaching, career recommendations, and technical roadmap outlines.</p>
        </div>
        <button className="btn btn-secondary" onClick={clearChat} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
          <Trash2 size={16} /> Clear Chat
        </button>
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="chat-window">
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.5rem', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--card-border)' }}>
            <div style={{ padding: '0.5rem', background: 'rgba(99,102,241,0.1)', borderRadius: '50%', color: 'var(--accent-primary)' }}>
              <MessageSquare size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontWeight: 700 }}>Career Coach Chat</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--success-color)' }}>● Online • Powered by Gemini AI</p>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {messages.map((msg, index) => (
              <div 
                key={index} 
                className={`chat-bubble ${msg.sender === 'assistant' ? 'assistant' : 'user'}`}
              >
                {msg.text}
              </div>
            ))}
            {loading && (
              <div className="chat-bubble assistant" style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                <span className="spinner" style={{ width: '12px', height: '12px', borderLeftColor: '#fff', margin: 0 }}></span>
                Assistant is thinking...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Choice Chips */}
          <div className="chat-chips" style={{ borderTop: '1px solid var(--card-border)', background: 'rgba(0,0,0,0.1)' }}>
            {quickChips.map((chip, idx) => (
              <button 
                key={idx} 
                className="chat-chip"
                onClick={() => handleSend(chip)}
                disabled={loading}
              >
                {chip} <ArrowRight size={12} style={{ verticalAlign: 'middle', marginLeft: '0.25rem' }} />
              </button>
            ))}
          </div>

          {/* Input Area */}
          <div className="chat-input-area">
            <input 
              type="text" 
              className="input-field" 
              style={{ margin: 0 }}
              placeholder="Ask a question (e.g. Write a resume objective for Java Developer...)" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={loading}
            />
            <button 
              className="btn btn-primary" 
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              style={{ padding: '0.75rem 1.25rem' }}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CareerAssistant;
