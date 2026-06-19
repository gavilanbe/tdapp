// Settings Panel
import React, { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { Window } from '../windows/Window';
import { storage } from '../../services/storage';

type TabType = 'pomodoro' | 'notifications' | 'ai' | 'appearance' | 'data';

export const Settings: React.FC = () => {
  const { settings, updateSettings, checkOllamaConnection, ollamaConnected } =
    useAppStore();
  const [activeTab, setActiveTab] = useState<TabType>('pomodoro');
  const [testingConnection, setTestingConnection] = useState(false);

  const handlePomodoroChange = (
    key: keyof typeof settings.pomodoro,
    value: number | boolean
  ) => {
    updateSettings({
      pomodoro: { ...settings.pomodoro, [key]: value },
    });
  };

  const handleNotificationChange = (
    key: keyof typeof settings.notifications,
    value: number | boolean
  ) => {
    updateSettings({
      notifications: { ...settings.notifications, [key]: value },
    });
  };

  const handleAIChange = (
    key: keyof typeof settings.ai,
    value: string | boolean
  ) => {
    updateSettings({
      ai: { ...settings.ai, [key]: value },
    });
  };

  const handleAppearanceChange = (
    key: keyof typeof settings.appearance,
    value: string | boolean
  ) => {
    updateSettings({
      appearance: { ...settings.appearance, [key]: value },
    });
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    await checkOllamaConnection();
    setTestingConnection(false);
  };

  const handleExportData = async () => {
    const data = await storage.exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tdapp-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const text = await file.text();
        const data = JSON.parse(text);
        await storage.importData(data);
        window.location.reload();
      }
    };
    input.click();
  };

  const handleClearData = async () => {
    if (
      confirm(
        'Are you sure you want to clear all data? This cannot be undone!'
      )
    ) {
      await storage.clearAllData();
      window.location.reload();
    }
  };

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'pomodoro', label: 'Timer', icon: '🍅' },
    { id: 'notifications', label: 'Alerts', icon: '🔔' },
    { id: 'ai', label: 'AI', icon: '🤖' },
    { id: 'appearance', label: 'Look', icon: '🎨' },
    { id: 'data', label: 'Data', icon: '💾' },
  ];

  return (
    <Window title="Settings" icon="⚙️" fullscreen>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {/* Tabs */}
        <div className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {/* Pomodoro Settings */}
          {activeTab === 'pomodoro' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="field-row-stacked">
                <label>Focus Duration: {settings.pomodoro.focusDuration / 60} min</label>
                <input
                  type="range"
                  min={5}
                  max={60}
                  step={5}
                  value={settings.pomodoro.focusDuration / 60}
                  onChange={(e) =>
                    handlePomodoroChange('focusDuration', Number(e.target.value) * 60)
                  }
                />
              </div>
              <div className="field-row-stacked">
                <label>Short Break: {settings.pomodoro.shortBreakDuration / 60} min</label>
                <input
                  type="range"
                  min={1}
                  max={15}
                  value={settings.pomodoro.shortBreakDuration / 60}
                  onChange={(e) =>
                    handlePomodoroChange('shortBreakDuration', Number(e.target.value) * 60)
                  }
                />
              </div>
              <div className="field-row-stacked">
                <label>Long Break: {settings.pomodoro.longBreakDuration / 60} min</label>
                <input
                  type="range"
                  min={10}
                  max={30}
                  step={5}
                  value={settings.pomodoro.longBreakDuration / 60}
                  onChange={(e) =>
                    handlePomodoroChange('longBreakDuration', Number(e.target.value) * 60)
                  }
                />
              </div>
              <div className="field-row-stacked">
                <label>Sessions before long break: {settings.pomodoro.sessionsBeforeLongBreak}</label>
                <input
                  type="range"
                  min={2}
                  max={6}
                  value={settings.pomodoro.sessionsBeforeLongBreak}
                  onChange={(e) =>
                    handlePomodoroChange('sessionsBeforeLongBreak', Number(e.target.value))
                  }
                />
              </div>
              <div className="field-row">
                <input
                  type="checkbox"
                  id="autoStartBreaks"
                  checked={settings.pomodoro.autoStartBreaks}
                  onChange={(e) =>
                    handlePomodoroChange('autoStartBreaks', e.target.checked)
                  }
                />
                <label htmlFor="autoStartBreaks">Auto-start breaks</label>
              </div>
              <div className="field-row">
                <input
                  type="checkbox"
                  id="soundEnabled"
                  checked={settings.pomodoro.soundEnabled}
                  onChange={(e) =>
                    handlePomodoroChange('soundEnabled', e.target.checked)
                  }
                />
                <label htmlFor="soundEnabled">Sound enabled</label>
              </div>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === 'notifications' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="field-row">
                <input
                  type="checkbox"
                  id="notificationsEnabled"
                  checked={settings.notifications.enabled}
                  onChange={(e) =>
                    handleNotificationChange('enabled', e.target.checked)
                  }
                />
                <label htmlFor="notificationsEnabled">Enable notifications</label>
              </div>
              <div className="field-row">
                <input
                  type="checkbox"
                  id="breakReminders"
                  checked={settings.notifications.breakReminders}
                  onChange={(e) =>
                    handleNotificationChange('breakReminders', e.target.checked)
                  }
                />
                <label htmlFor="breakReminders">Break reminders</label>
              </div>
              <div className="field-row">
                <input
                  type="checkbox"
                  id="hyperfocusAlerts"
                  checked={settings.notifications.hyperfocusAlerts}
                  onChange={(e) =>
                    handleNotificationChange('hyperfocusAlerts', e.target.checked)
                  }
                />
                <label htmlFor="hyperfocusAlerts">Hyperfocus alerts</label>
              </div>
              {settings.notifications.hyperfocusAlerts && (
                <div className="field-row-stacked">
                  <label>
                    Alert after: {settings.notifications.hyperfocusThreshold} min
                  </label>
                  <input
                    type="range"
                    min={30}
                    max={180}
                    step={15}
                    value={settings.notifications.hyperfocusThreshold}
                    onChange={(e) =>
                      handleNotificationChange('hyperfocusThreshold', Number(e.target.value))
                    }
                  />
                </div>
              )}
              <div className="field-row">
                <input
                  type="checkbox"
                  id="moodCheckIns"
                  checked={settings.notifications.moodCheckIns}
                  onChange={(e) =>
                    handleNotificationChange('moodCheckIns', e.target.checked)
                  }
                />
                <label htmlFor="moodCheckIns">Mood check-in reminders</label>
              </div>
            </div>
          )}

          {/* AI Settings */}
          {activeTab === 'ai' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="field-row-stacked">
                <label>Ollama URL</label>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <input
                    type="text"
                    value={settings.ai.ollamaUrl}
                    onChange={(e) => handleAIChange('ollamaUrl', e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <button
                    onClick={handleTestConnection}
                    disabled={testingConnection}
                  >
                    {testingConnection ? '...' : 'Test'}
                  </button>
                </div>
                <span
                  style={{
                    fontSize: '10px',
                    color: ollamaConnected ? '#00aa00' : '#aa0000',
                  }}
                >
                  {ollamaConnected ? '✓ Connected' : '✗ Not connected'}
                </span>
              </div>
              <div className="field-row-stacked">
                <label>Model</label>
                <input
                  type="text"
                  value={settings.ai.model}
                  onChange={(e) => handleAIChange('model', e.target.value)}
                />
                <span style={{ fontSize: '10px', color: '#808080' }}>
                  Recommended: tdapp-coach (custom) or phi3
                </span>
              </div>
              <div className="field-row">
                <input
                  type="checkbox"
                  id="bodyDoubling"
                  checked={settings.ai.bodyDoublingEnabled}
                  onChange={(e) =>
                    handleAIChange('bodyDoublingEnabled', e.target.checked)
                  }
                />
                <label htmlFor="bodyDoubling">Body doubling messages</label>
              </div>
              <div className="field-row">
                <input
                  type="checkbox"
                  id="taskBreakdown"
                  checked={settings.ai.taskBreakdownEnabled}
                  onChange={(e) =>
                    handleAIChange('taskBreakdownEnabled', e.target.checked)
                  }
                />
                <label htmlFor="taskBreakdown">AI task breakdown</label>
              </div>
              <div className="field-row-stacked">
                <label>Encouragement Level</label>
                <select
                  value={settings.ai.encouragementLevel}
                  onChange={(e) =>
                    handleAIChange('encouragementLevel', e.target.value)
                  }
                >
                  <option value="minimal">Minimal</option>
                  <option value="moderate">Moderate</option>
                  <option value="frequent">Frequent</option>
                </select>
              </div>
            </div>
          )}

          {/* Appearance Settings */}
          {activeTab === 'appearance' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="field-row-stacked">
                <label>Theme</label>
                <select
                  value={settings.appearance.theme}
                  onChange={(e) => handleAppearanceChange('theme', e.target.value)}
                >
                  <option value="win95">Windows 95 Classic</option>
                  <option value="win95-dark">Windows 95 Dark</option>
                </select>
              </div>
              <div className="field-row">
                <input
                  type="checkbox"
                  id="reduceAnimations"
                  checked={settings.appearance.reduceAnimations}
                  onChange={(e) =>
                    handleAppearanceChange('reduceAnimations', e.target.checked)
                  }
                />
                <label htmlFor="reduceAnimations">Reduce animations</label>
              </div>
              <div className="field-row-stacked">
                <label>Font Size</label>
                <select
                  value={settings.appearance.fontSize}
                  onChange={(e) =>
                    handleAppearanceChange('fontSize', e.target.value)
                  }
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>
            </div>
          )}

          {/* Data Management */}
          {activeTab === 'data' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <fieldset>
                <legend>Backup & Restore</legend>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={handleExportData}>📤 Export Data</button>
                  <button onClick={handleImportData}>📥 Import Data</button>
                </div>
              </fieldset>
              <fieldset>
                <legend>⚠️ Danger Zone</legend>
                <p style={{ margin: '0 0 8px 0', fontSize: '11px', color: '#aa0000' }}>
                  This will permanently delete all your data!
                </p>
                <button
                  onClick={handleClearData}
                  style={{ background: '#ffcccc' }}
                >
                  🗑️ Clear All Data
                </button>
              </fieldset>
            </div>
          )}
        </div>

        {/* About */}
        <fieldset>
          <legend>About TDAPP</legend>
          <p style={{ margin: 0, fontSize: '11px' }}>
            TDAPP v1.0.0 - Your ADHD-friendly productivity companion.
            <br />
            Built with love using React, Windows 95 aesthetics, and local AI.
            <br />
            <span style={{ color: '#808080' }}>
              Your data stays on your device. Always.
            </span>
          </p>
        </fieldset>
      </div>
    </Window>
  );
};

export default Settings;
