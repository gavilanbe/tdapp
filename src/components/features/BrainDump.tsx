// Brain Dump - Quick thought capture for ADHD minds
import React, { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { Window } from '../windows/Window';
import { formatDistanceToNow } from 'date-fns';

export const BrainDump: React.FC = () => {
  const {
    brainDumps,
    addBrainDump,
    processBrainDump,
    deleteBrainDump,
    ollamaConnected,
  } = useAppStore();

  const [input, setInput] = useState('');
  const [processing, setProcessing] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    await addBrainDump(input.trim());
    setInput('');
  };

  const handleProcess = async (dumpId: string) => {
    if (!ollamaConnected) {
      setAiResponse('AI is offline. Please check if Ollama is running.');
      return;
    }

    setProcessing(dumpId);
    setAiResponse(null);
    const response = await processBrainDump(dumpId);
    setAiResponse(response);
    setProcessing(null);
  };

  const unprocessed = brainDumps.filter((d) => !d.processed);
  const processed = brainDumps.filter((d) => d.processed);

  return (
    <Window
      title="Brain Dump"
      icon="🧠"
      fullscreen
      statusBar={
        <>
          <p className="status-bar-field">
            Unprocessed: {unprocessed.length}
          </p>
          <p className="status-bar-field">
            Total: {brainDumps.length}
          </p>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Quick Input */}
        <fieldset>
          <legend>Quick Capture</legend>
          <p style={{ margin: '0 0 8px 0', fontSize: '11px', color: '#808080' }}>
            Don't filter, just dump! Get it out of your head.
          </p>
          <form onSubmit={handleSubmit}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="What's on your mind? A random thought? A task idea? Something you need to remember? Just type..."
              style={{
                width: '100%',
                minHeight: '80px',
                marginBottom: '8px',
                resize: 'vertical',
              }}
              autoFocus
            />
            <button type="submit" disabled={!input.trim()}>
              💭 Dump It
            </button>
          </form>
        </fieldset>

        {/* AI Response */}
        {aiResponse && (
          <fieldset>
            <legend>🤖 AI Says</legend>
            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{aiResponse}</p>
            <button
              onClick={() => setAiResponse(null)}
              style={{ marginTop: '8px', fontSize: '10px' }}
            >
              Dismiss
            </button>
          </fieldset>
        )}

        {/* Unprocessed Thoughts */}
        {unprocessed.length > 0 && (
          <fieldset>
            <legend>📥 Inbox ({unprocessed.length})</legend>
            <div className="list-container" style={{ maxHeight: '200px' }}>
              {unprocessed.map((dump) => (
                <div
                  key={dump.id}
                  style={{
                    padding: '8px',
                    borderBottom: '1px solid #c0c0c0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <p style={{ margin: 0, fontSize: '12px' }}>{dump.content}</p>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontSize: '10px', color: '#808080' }}>
                      {formatDistanceToNow(new Date(dump.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {ollamaConnected && (
                        <button
                          onClick={() => handleProcess(dump.id)}
                          disabled={processing === dump.id}
                          style={{ fontSize: '10px', padding: '2px 6px' }}
                        >
                          {processing === dump.id ? '...' : '🤖 Process'}
                        </button>
                      )}
                      <button
                        onClick={() => deleteBrainDump(dump.id)}
                        style={{ fontSize: '10px', padding: '2px 6px' }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </fieldset>
        )}

        {/* Processed Thoughts */}
        {processed.length > 0 && (
          <details>
            <summary style={{ cursor: 'pointer' }}>
              ✅ Processed ({processed.length})
            </summary>
            <div
              className="list-container"
              style={{ maxHeight: '150px', marginTop: '8px' }}
            >
              {processed.map((dump) => (
                <div
                  key={dump.id}
                  style={{
                    padding: '8px',
                    borderBottom: '1px solid #c0c0c0',
                    opacity: 0.7,
                  }}
                >
                  <p style={{ margin: 0, fontSize: '11px' }}>{dump.content}</p>
                  <span style={{ fontSize: '10px', color: '#808080' }}>
                    {formatDistanceToNow(new Date(dump.createdAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              ))}
            </div>
          </details>
        )}

        {/* Empty State */}
        {brainDumps.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '32px',
              color: '#808080',
            }}
          >
            <p style={{ fontSize: '24px', margin: '0 0 8px 0' }}>🧠</p>
            <p style={{ margin: 0 }}>Your brain dump inbox is empty!</p>
            <p style={{ margin: '4px 0 0 0', fontSize: '11px' }}>
              Use the field above to quickly capture thoughts, ideas, or tasks.
            </p>
          </div>
        )}

        {/* Tips */}
        <fieldset>
          <legend>💡 Why Brain Dump?</legend>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '11px' }}>
            <li>Clear working memory = better focus</li>
            <li>Random thoughts won't interrupt you later</li>
            <li>AI can help categorize and prioritize</li>
            <li>No thought is too small or random</li>
          </ul>
        </fieldset>
      </div>
    </Window>
  );
};

export default BrainDump;
