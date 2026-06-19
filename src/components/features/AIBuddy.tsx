// AI Buddy - Your ADHD accountability partner
import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../../stores/appStore';
import { Window } from '../windows/Window';
import { format } from 'date-fns';

export const AIBuddy: React.FC = () => {
  const {
    aiMessages,
    sendMessage,
    ollamaConnected,
    checkOllamaConnection,
    pomodoroState,
    tasks,
  } = useAppStore();

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const pendingTasks = tasks.filter((t) => t.status !== 'completed');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages]);

  const handleSend = async (message: string = input) => {
    if (!message.trim() || isLoading || !ollamaConnected) return;

    setIsLoading(true);
    setInput('');
    await sendMessage(message.trim());
    setIsLoading(false);
  };

  const handleQuickAction = async (action: string) => {
    let message = '';
    switch (action) {
      case 'stuck':
        message =
          "I'm feeling stuck and can't get started. Help me with a tiny first step.";
        break;
      case 'overwhelmed':
        message =
          "I'm feeling overwhelmed by everything I need to do. Help me prioritize.";
        break;
      case 'motivation':
        message =
          "I need some motivation. Remind me why I'm doing this and give me encouragement.";
        break;
      case 'break':
        message =
          'Should I take a break? Help me decide and suggest what kind of break.';
        break;
      case 'focus':
        message =
          "I keep getting distracted. Help me refocus on what's important right now.";
        break;
    }
    await handleSend(message);
  };

  const quickActions = [
    { id: 'stuck', label: "I'm stuck", icon: '🧊' },
    { id: 'overwhelmed', label: 'Overwhelmed', icon: '😰' },
    { id: 'motivation', label: 'Need motivation', icon: '💪' },
    { id: 'break', label: 'Break time?', icon: '☕' },
    { id: 'focus', label: 'Help me focus', icon: '🎯' },
  ];

  return (
    <Window
      title="AI Buddy"
      icon="🤖"
      fullscreen
      statusBar={
        <>
          <p className="status-bar-field">
            Status: {ollamaConnected ? 'Connected' : 'Offline'}
          </p>
          <p className="status-bar-field">
            Messages: {aiMessages.length}
          </p>
        </>
      }
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: 'calc(100vh - 180px)',
          gap: '8px',
        }}
      >
        {/* Connection Status */}
        {!ollamaConnected && (
          <fieldset style={{ background: '#ffcccc' }}>
            <legend>⚠️ Offline</legend>
            <p style={{ margin: '0 0 8px 0', fontSize: '11px' }}>
              AI is not connected. Make sure Ollama is running.
            </p>
            <button onClick={checkOllamaConnection}>🔄 Retry Connection</button>
          </fieldset>
        )}

        {/* Quick Actions */}
        <div
          style={{
            display: 'flex',
            gap: '4px',
            flexWrap: 'wrap',
          }}
        >
          {quickActions.map((action) => (
            <button
              key={action.id}
              onClick={() => handleQuickAction(action.id)}
              disabled={isLoading || !ollamaConnected}
              style={{ fontSize: '10px', padding: '4px 8px' }}
            >
              {action.icon} {action.label}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div
          className="list-container"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '8px',
            background: 'white',
          }}
        >
          {aiMessages.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '32px',
                color: '#808080',
              }}
            >
              <p style={{ fontSize: '32px', margin: '0 0 8px 0' }}>🤖</p>
              <p style={{ margin: 0, fontWeight: 'bold' }}>
                Hey! I'm your ADHD buddy.
              </p>
              <p style={{ margin: '8px 0 0 0', fontSize: '11px' }}>
                I'm here to help you stay on track, break down tasks, and
                provide support when you're stuck.
              </p>
              <p style={{ margin: '8px 0 0 0', fontSize: '11px' }}>
                Try one of the quick actions above or just chat!
              </p>
            </div>
          ) : (
            aiMessages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  marginBottom: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                }}
              >
                <div
                  style={{
                    maxWidth: '85%',
                    padding: '8px 12px',
                    background:
                      msg.role === 'user' ? '#000080' : '#f0f0f0',
                    color: msg.role === 'user' ? '#ffffff' : '#000000',
                    boxShadow:
                      'inset -1px -1px #808080, inset 1px 1px #ffffff',
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      whiteSpace: 'pre-wrap',
                      fontSize: '12px',
                      lineHeight: '1.4',
                    }}
                  >
                    {msg.content}
                  </p>
                </div>
                <span
                  style={{
                    fontSize: '9px',
                    color: '#808080',
                    marginTop: '2px',
                  }}
                >
                  {format(new Date(msg.timestamp), 'h:mm a')}
                </span>
              </div>
            ))
          )}
          {isLoading && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#808080',
              }}
            >
              <span className="blink">🤖</span>
              <span style={{ fontSize: '11px' }}>Thinking...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          style={{ display: 'flex', gap: '4px' }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              ollamaConnected
                ? "What's on your mind?"
                : 'AI is offline...'
            }
            disabled={!ollamaConnected}
            style={{
              flex: 1,
              minHeight: '50px',
              maxHeight: '100px',
              resize: 'none',
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading || !ollamaConnected}
            style={{ padding: '8px 16px', alignSelf: 'stretch' }}
          >
            Send
          </button>
        </form>

        {/* Context Info */}
        <details style={{ fontSize: '10px' }}>
          <summary style={{ cursor: 'pointer', color: '#808080' }}>
            Context shared with AI
          </summary>
          <div
            style={{
              padding: '8px',
              background: '#f0f0f0',
              marginTop: '4px',
            }}
          >
            <p style={{ margin: '0 0 4px 0' }}>
              Pomodoros today: {pomodoroState.sessionsCompleted}
            </p>
            <p style={{ margin: '0 0 4px 0' }}>
              Pending tasks: {pendingTasks.length}
            </p>
            <p style={{ margin: 0 }}>
              Time:{' '}
              {new Date().getHours() < 12
                ? 'Morning'
                : new Date().getHours() < 17
                ? 'Afternoon'
                : new Date().getHours() < 21
                ? 'Evening'
                : 'Night'}
            </p>
          </div>
        </details>
      </div>
    </Window>
  );
};

export default AIBuddy;
