// Mood Check-in - Track emotions and energy for ADHD
import React, { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { Window } from '../windows/Window';
import type { MoodLevel, EnergyLevel } from '../../types';
import { format, subDays, startOfDay } from 'date-fns';

export const MoodCheck: React.FC = () => {
  const { moodEntries, logMood, ollamaConnected, sendMessage } = useAppStore();
  const [selectedMood, setSelectedMood] = useState<MoodLevel | null>(null);
  const [selectedEnergy, setSelectedEnergy] = useState<EnergyLevel | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [aiTip, setAiTip] = useState<string | null>(null);

  const moodEmojis: { level: MoodLevel; emoji: string; label: string }[] = [
    { level: 1, emoji: '😢', label: 'Rough' },
    { level: 2, emoji: '😕', label: 'Meh' },
    { level: 3, emoji: '😐', label: 'Okay' },
    { level: 4, emoji: '🙂', label: 'Good' },
    { level: 5, emoji: '😊', label: 'Great' },
  ];

  const energyLevels: { level: EnergyLevel; label: string }[] = [
    { level: 1, label: 'Exhausted' },
    { level: 2, label: 'Low' },
    { level: 3, label: 'Moderate' },
    { level: 4, label: 'Good' },
    { level: 5, label: 'High' },
  ];

  const handleSubmit = async () => {
    if (!selectedMood || !selectedEnergy) return;

    setSubmitting(true);
    await logMood(selectedMood, selectedEnergy, notes || undefined);

    // Get AI tip if connected
    if (ollamaConnected) {
      try {
        const response = await sendMessage(
          `Quick check-in: mood ${selectedMood}/5, energy ${selectedEnergy}/5${
            notes ? `. Notes: ${notes}` : ''
          }. Give me a brief, supportive message and one small suggestion.`
        );
        setAiTip(response);
      } catch {
        // Ignore AI errors
      }
    }

    setSelectedMood(null);
    setSelectedEnergy(null);
    setNotes('');
    setSubmitting(false);
  };

  // Get last 7 days of mood data for chart
  const getLast7DaysMoods = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayStart = startOfDay(date);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const dayMoods = moodEntries.filter((m) => {
        const entryDate = new Date(m.createdAt);
        return entryDate >= dayStart && entryDate < dayEnd;
      });

      const avgMood =
        dayMoods.length > 0
          ? dayMoods.reduce((sum, m) => sum + m.level, 0) / dayMoods.length
          : null;

      days.push({
        date,
        label: format(date, 'EEE'),
        avgMood,
        count: dayMoods.length,
      });
    }
    return days;
  };

  const last7Days = getLast7DaysMoods();
  const todayEntries = moodEntries.filter((m) => {
    const today = new Date();
    const entryDate = new Date(m.createdAt);
    return entryDate.toDateString() === today.toDateString();
  });

  return (
    <Window
      title="Mood Check-in"
      icon="😊"
      fullscreen
      statusBar={
        <>
          <p className="status-bar-field">
            Today: {todayEntries.length} check-ins
          </p>
          <p className="status-bar-field">
            Total: {moodEntries.length}
          </p>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* AI Tip */}
        {aiTip && (
          <fieldset>
            <legend>🤖 AI Says</legend>
            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{aiTip}</p>
            <button
              onClick={() => setAiTip(null)}
              style={{ marginTop: '8px', fontSize: '10px' }}
            >
              Dismiss
            </button>
          </fieldset>
        )}

        {/* Mood Selection */}
        <fieldset>
          <legend>How are you feeling?</legend>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-around',
              padding: '8px 0',
            }}
          >
            {moodEmojis.map((mood) => (
              <button
                key={mood.level}
                onClick={() => setSelectedMood(mood.level)}
                style={{
                  fontSize: '32px',
                  padding: '8px',
                  background: selectedMood === mood.level ? '#000080' : undefined,
                  border: selectedMood === mood.level ? '2px solid #000080' : undefined,
                }}
              >
                {mood.emoji}
              </button>
            ))}
          </div>
          {selectedMood && (
            <p style={{ textAlign: 'center', margin: '4px 0 0 0', fontSize: '12px' }}>
              {moodEmojis.find((m) => m.level === selectedMood)?.label}
            </p>
          )}
        </fieldset>

        {/* Energy Selection */}
        <fieldset>
          <legend>Energy Level</legend>
          <div style={{ padding: '8px 0' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '4px',
              }}
            >
              {energyLevels.map((energy) => (
                <button
                  key={energy.level}
                  onClick={() => setSelectedEnergy(energy.level)}
                  style={{
                    flex: 1,
                    margin: '0 2px',
                    padding: '8px 4px',
                    fontSize: '10px',
                    background:
                      selectedEnergy === energy.level ? '#000080' : undefined,
                    color: selectedEnergy === energy.level ? '#ffffff' : undefined,
                  }}
                >
                  {energy.label}
                </button>
              ))}
            </div>
            <div
              className="progress-container"
              style={{ height: '16px', marginTop: '8px' }}
            >
              <div
                className="progress-bar"
                style={{
                  width: selectedEnergy ? `${(selectedEnergy / 5) * 100}%` : '0%',
                  background:
                    selectedEnergy && selectedEnergy <= 2
                      ? '#ff0000'
                      : selectedEnergy === 3
                      ? '#ffff00'
                      : '#00ff00',
                }}
              />
            </div>
          </div>
        </fieldset>

        {/* Notes */}
        <fieldset>
          <legend>Notes (optional)</legend>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What's influencing your mood? Any triggers or wins?"
            style={{ width: '100%', minHeight: '60px' }}
          />
        </fieldset>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!selectedMood || !selectedEnergy || submitting}
          style={{ padding: '12px', fontSize: '14px' }}
        >
          {submitting ? 'Saving...' : '✓ Log Check-in'}
        </button>

        {/* Weekly Overview */}
        <fieldset>
          <legend>📊 Last 7 Days</legend>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              height: '80px',
              padding: '8px 0',
            }}
          >
            {last7Days.map((day, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flex: 1,
                }}
              >
                <div
                  style={{
                    width: '80%',
                    height: day.avgMood ? `${day.avgMood * 12}px` : '4px',
                    background: day.avgMood
                      ? day.avgMood >= 4
                        ? '#00aa00'
                        : day.avgMood >= 3
                        ? '#aaaa00'
                        : '#aa0000'
                      : '#c0c0c0',
                    marginBottom: '4px',
                  }}
                  title={
                    day.avgMood
                      ? `Avg: ${day.avgMood.toFixed(1)} (${day.count} check-ins)`
                      : 'No data'
                  }
                />
                <span style={{ fontSize: '10px' }}>{day.label}</span>
              </div>
            ))}
          </div>
        </fieldset>

        {/* Today's Entries */}
        {todayEntries.length > 0 && (
          <details>
            <summary style={{ cursor: 'pointer' }}>
              Today's Check-ins ({todayEntries.length})
            </summary>
            <div
              className="list-container"
              style={{ maxHeight: '120px', marginTop: '8px' }}
            >
              {todayEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="list-item"
                  style={{ justifyContent: 'space-between' }}
                >
                  <span>
                    {moodEmojis.find((m) => m.level === entry.level)?.emoji}{' '}
                    Energy: {entry.energy}/5
                  </span>
                  <span style={{ fontSize: '10px', color: '#808080' }}>
                    {format(new Date(entry.createdAt), 'h:mm a')}
                  </span>
                </div>
              ))}
            </div>
          </details>
        )}

        {/* Tips */}
        <fieldset>
          <legend>💡 Why Track Mood?</legend>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '11px' }}>
            <li>Identify patterns and triggers</li>
            <li>Understand your ADHD rhythms</li>
            <li>Celebrate the good days</li>
            <li>Get personalized AI support</li>
          </ul>
        </fieldset>
      </div>
    </Window>
  );
};

export default MoodCheck;
