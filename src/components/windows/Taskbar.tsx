// Windows 95 Style Taskbar
import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../stores/appStore';
import type { ViewType } from '../../types';

interface NavItem {
  id: ViewType;
  label: string;
  icon: string;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: '🏠' },
  { id: 'tasks', label: 'Tasks', icon: '📋' },
  { id: 'pomodoro', label: 'Focus', icon: '🍅' },
  { id: 'brain-dump', label: 'Dump', icon: '🧠' },
  { id: 'ai-buddy', label: 'AI', icon: '🤖' },
];

export const Taskbar: React.FC = () => {
  const { currentView, setView, ollamaConnected, pomodoroState } = useAppStore();
  const [time, setTime] = useState(new Date());
  const [showStartMenu, setShowStartMenu] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      {showStartMenu && (
        <div
          className="start-menu"
          style={{
            position: 'fixed',
            bottom: '52px',
            left: '4px',
            zIndex: 10000,
          }}
        >
          <div className="window" style={{ margin: 0 }}>
            <div className="window-body" style={{ padding: '4px' }}>
              <StartMenuItem
                icon="📊"
                label="Dashboard"
                onClick={() => {
                  setView('dashboard');
                  setShowStartMenu(false);
                }}
              />
              <StartMenuItem
                icon="😊"
                label="Mood Check"
                onClick={() => {
                  setView('mood');
                  setShowStartMenu(false);
                }}
              />
              <StartMenuItem
                icon="🎯"
                label="Routines"
                onClick={() => {
                  setView('routines');
                  setShowStartMenu(false);
                }}
              />
              <StartMenuItem
                icon="🍭"
                label="Dopamine Menu"
                onClick={() => {
                  setView('dopamine-menu');
                  setShowStartMenu(false);
                }}
              />
              <hr style={{ margin: '4px 0' }} />
              <StartMenuItem
                icon="⚙️"
                label="Settings"
                onClick={() => {
                  setView('settings');
                  setShowStartMenu(false);
                }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="taskbar">
        <button
          className="start-button"
          onClick={() => setShowStartMenu(!showStartMenu)}
          style={{ fontWeight: 'bold' }}
        >
          Start
        </button>

        <div className="taskbar-apps">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`taskbar-app ${currentView === item.id ? 'active' : ''}`}
              onClick={() => setView(item.id)}
            >
              <span style={{ marginRight: '4px' }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div
          className="taskbar-clock"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {pomodoroState.isRunning && (
            <span style={{ color: pomodoroState.isPaused ? '#808080' : '#ff0000' }}>
              🍅
            </span>
          )}
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: ollamaConnected ? '#00ff00' : '#ff0000',
              display: 'inline-block',
            }}
            title={ollamaConnected ? 'AI Connected' : 'AI Offline'}
          />
          {formatTime(time)}
        </div>
      </div>
    </>
  );
};

const StartMenuItem: React.FC<{
  icon: string;
  label: string;
  onClick: () => void;
}> = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      width: '100%',
      padding: '4px 8px',
      textAlign: 'left',
      background: 'transparent',
      border: 'none',
      cursor: 'pointer',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.background = '#000080';
      e.currentTarget.style.color = '#ffffff';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.background = 'transparent';
      e.currentTarget.style.color = '#000000';
    }}
  >
    <span>{icon}</span>
    {label}
  </button>
);

export default Taskbar;
