// Dashboard - Main view for TDAPP
import React from 'react';
import { useAppStore } from '../../stores/appStore';
import { Window } from '../windows/Window';
import { formatDistanceToNow } from 'date-fns';

export const Dashboard: React.FC = () => {
  const {
    tasks,
    pomodoroState,
    moodEntries,
    ollamaConnected,
    setView,
  } = useAppStore();

  const pendingTasks = tasks.filter((t) => t.status !== 'completed');
  const todaysMoods = moodEntries.filter((m) => {
    const today = new Date();
    const entryDate = new Date(m.createdAt);
    return entryDate.toDateString() === today.toDateString();
  });
  const latestMood = todaysMoods[todaysMoods.length - 1];

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <Window
      title="TDAPP - Dashboard"
      icon="🏠"
      fullscreen
      statusBar={
        <>
          <p className="status-bar-field">
            Tasks: {pendingTasks.length} pending
          </p>
          <p className="status-bar-field">
            Pomodoros: {pomodoroState.sessionsCompleted} today
          </p>
          <p className="status-bar-field">
            AI: {ollamaConnected ? 'Online' : 'Offline'}
          </p>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Greeting */}
        <fieldset>
          <legend>{greeting}!</legend>
          <p style={{ margin: 0 }}>
            {latestMood ? (
              <>
                Last mood check: {['😢', '😕', '😐', '🙂', '😊'][latestMood.level - 1]}{' '}
                ({formatDistanceToNow(new Date(latestMood.createdAt), { addSuffix: true })})
              </>
            ) : (
              "You haven't checked in today. How are you feeling?"
            )}
          </p>
          {!latestMood && (
            <button
              onClick={() => setView('mood')}
              style={{ marginTop: '8px' }}
            >
              Check In Now
            </button>
          )}
        </fieldset>

        {/* Quick Actions */}
        <fieldset>
          <legend>Quick Actions</legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button onClick={() => setView('brain-dump')}>
              🧠 Brain Dump
            </button>
            <button onClick={() => setView('pomodoro')}>
              🍅 Start Focus
            </button>
            <button onClick={() => setView('dopamine-menu')}>
              🍭 Need Dopamine
            </button>
            <button onClick={() => setView('ai-buddy')}>
              🤖 Talk to AI
            </button>
          </div>
        </fieldset>

        {/* Current Focus */}
        {pomodoroState.isRunning && pomodoroState.currentSession && (
          <fieldset>
            <legend>🍅 Current Session</legend>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: '32px',
                  fontFamily: 'monospace',
                  margin: '8px 0',
                }}
              >
                {Math.floor(pomodoroState.timeRemaining / 60)}:
                {(pomodoroState.timeRemaining % 60).toString().padStart(2, '0')}
              </div>
              <p style={{ margin: 0 }}>
                {pomodoroState.currentSession.type === 'focus'
                  ? 'Focus Time'
                  : 'Break Time'}
                {pomodoroState.isPaused && ' (Paused)'}
              </p>
              <button
                onClick={() => setView('pomodoro')}
                style={{ marginTop: '8px' }}
              >
                Go to Timer
              </button>
            </div>
          </fieldset>
        )}

        {/* Top Tasks */}
        <fieldset>
          <legend>📋 Top Tasks</legend>
          {pendingTasks.length === 0 ? (
            <p style={{ margin: 0, color: '#808080' }}>
              No tasks yet. Add some to get started!
            </p>
          ) : (
            <div className="list-container" style={{ maxHeight: '150px' }}>
              {pendingTasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="list-item"
                  onClick={() => setView('tasks')}
                >
                  <input
                    type="checkbox"
                    checked={task.status === 'completed'}
                    readOnly
                  />
                  <span
                    style={{
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {task.title}
                  </span>
                  {task.priority === 'urgent' && (
                    <span style={{ color: '#ff0000' }}>!</span>
                  )}
                  {task.priority === 'high' && (
                    <span style={{ color: '#ff8800' }}>▲</span>
                  )}
                </div>
              ))}
            </div>
          )}
          <button
            onClick={() => setView('tasks')}
            style={{ marginTop: '8px', width: '100%' }}
          >
            View All Tasks
          </button>
        </fieldset>

        {/* Stats */}
        <fieldset>
          <legend>📊 Today's Stats</legend>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
              textAlign: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {pomodoroState.sessionsCompleted}
              </div>
              <div style={{ fontSize: '10px' }}>Pomodoros</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {tasks.filter((t) => t.status === 'completed').length}
              </div>
              <div style={{ fontSize: '10px' }}>Tasks Done</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {todaysMoods.length}
              </div>
              <div style={{ fontSize: '10px' }}>Check-ins</div>
            </div>
          </div>
        </fieldset>
      </div>
    </Window>
  );
};

export default Dashboard;
