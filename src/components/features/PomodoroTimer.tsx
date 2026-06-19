// Pomodoro Timer with ADHD-friendly features
import React, { useEffect, useRef } from 'react';
import { useAppStore } from '../../stores/appStore';
import { Window } from '../windows/Window';

export const PomodoroTimer: React.FC = () => {
  const {
    pomodoroState,
    tasks,
    settings,
    startPomodoro,
    pausePomodoro,
    resumePomodoro,
    stopPomodoro,
    tickPomodoro,
    startBreak,
  } = useAppStore();

  const intervalRef = useRef<number | null>(null);
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(null);

  const pendingTasks = tasks.filter((t) => t.status !== 'completed');
  const currentTask = tasks.find((t) => t.id === pomodoroState.currentSession?.taskId);

  useEffect(() => {
    if (pomodoroState.isRunning && !pomodoroState.isPaused) {
      intervalRef.current = window.setInterval(() => {
        tickPomodoro();
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [pomodoroState.isRunning, pomodoroState.isPaused, tickPomodoro]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress =
    pomodoroState.currentSession && pomodoroState.isRunning
      ? ((pomodoroState.currentSession.duration - pomodoroState.timeRemaining) /
          pomodoroState.currentSession.duration) *
        100
      : 0;

  const getSessionTypeLabel = () => {
    if (!pomodoroState.currentSession) return '';
    switch (pomodoroState.currentSession.type) {
      case 'focus':
        return '🍅 Focus Time';
      case 'short_break':
        return '☕ Short Break';
      case 'long_break':
        return '🌴 Long Break';
    }
  };

  const needsLongBreak =
    pomodoroState.sessionsCompleted > 0 &&
    pomodoroState.sessionsCompleted % settings.pomodoro.sessionsBeforeLongBreak === 0;

  return (
    <Window
      title="Pomodoro Timer"
      icon="🍅"
      fullscreen
      statusBar={
        <>
          <p className="status-bar-field">
            Sessions: {pomodoroState.sessionsCompleted}
          </p>
          <p className="status-bar-field">
            {needsLongBreak ? 'Long break earned!' : `${settings.pomodoro.sessionsBeforeLongBreak - (pomodoroState.sessionsCompleted % settings.pomodoro.sessionsBeforeLongBreak)} until long break`}
          </p>
        </>
      }
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
          padding: '16px 0',
        }}
      >
        {/* Timer Display */}
        <div
          style={{
            fontSize: '64px',
            fontFamily: 'monospace',
            fontWeight: 'bold',
            textShadow: '2px 2px 0 #808080',
          }}
        >
          {formatTime(pomodoroState.timeRemaining)}
        </div>

        {/* Progress Bar */}
        {pomodoroState.isRunning && (
          <div className="progress-container" style={{ width: '80%', maxWidth: '300px' }}>
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
        )}

        {/* Session Type */}
        {pomodoroState.isRunning && (
          <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
            {getSessionTypeLabel()}
            {pomodoroState.isPaused && ' (PAUSED)'}
          </div>
        )}

        {/* Current Task */}
        {currentTask && (
          <fieldset style={{ width: '80%', maxWidth: '300px' }}>
            <legend>Working on:</legend>
            <p style={{ margin: 0, fontWeight: 'bold' }}>{currentTask.title}</p>
          </fieldset>
        )}

        {/* Controls */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {!pomodoroState.isRunning ? (
            <>
              <button
                onClick={() => startPomodoro(selectedTaskId || undefined)}
                style={{ padding: '12px 24px', fontSize: '14px', fontWeight: 'bold' }}
              >
                ▶ Start Focus
              </button>
              <button onClick={() => startBreak(false)}>☕ Short Break</button>
              <button onClick={() => startBreak(true)}>🌴 Long Break</button>
            </>
          ) : (
            <>
              {pomodoroState.isPaused ? (
                <button
                  onClick={resumePomodoro}
                  style={{ padding: '12px 24px', fontSize: '14px', fontWeight: 'bold' }}
                >
                  ▶ Resume
                </button>
              ) : (
                <button
                  onClick={pausePomodoro}
                  style={{ padding: '12px 24px', fontSize: '14px' }}
                >
                  ⏸ Pause
                </button>
              )}
              <button onClick={() => stopPomodoro(true)}>⏹ Stop</button>
            </>
          )}
        </div>

        {/* Task Selector - Only when not running */}
        {!pomodoroState.isRunning && pendingTasks.length > 0 && (
          <fieldset style={{ width: '80%', maxWidth: '300px' }}>
            <legend>Link to task (optional):</legend>
            <select
              value={selectedTaskId || ''}
              onChange={(e) => setSelectedTaskId(e.target.value || null)}
              style={{ width: '100%' }}
            >
              <option value="">-- No task --</option>
              {pendingTasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>
          </fieldset>
        )}

        {/* Tips */}
        <fieldset style={{ width: '80%', maxWidth: '400px' }}>
          <legend>💡 ADHD Tips</legend>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '11px' }}>
            <li>Can't focus? Start with just 10 minutes</li>
            <li>Feeling stuck? Try the Brain Dump feature</li>
            <li>Need a boost? Check the Dopamine Menu</li>
            <li>It's okay to pause - you can always resume</li>
          </ul>
        </fieldset>

        {/* Quick Settings */}
        <details style={{ width: '80%', maxWidth: '400px' }}>
          <summary style={{ cursor: 'pointer' }}>⚙️ Timer Settings</summary>
          <div style={{ padding: '8px', marginTop: '8px' }}>
            <div className="field-row-stacked">
              <label>Focus duration: {settings.pomodoro.focusDuration / 60} min</label>
              <label>Short break: {settings.pomodoro.shortBreakDuration / 60} min</label>
              <label>Long break: {settings.pomodoro.longBreakDuration / 60} min</label>
              <p style={{ fontSize: '10px', color: '#808080' }}>
                Change in Settings menu
              </p>
            </div>
          </div>
        </details>
      </div>
    </Window>
  );
};

export default PomodoroTimer;
