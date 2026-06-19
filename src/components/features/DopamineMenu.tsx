// Dopamine Menu - Quick mood boosters for when you're stuck
import React, { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { Window } from '../windows/Window';
import type { DopamineMenuItem } from '../../types';
import { v4 as uuid } from 'uuid';

export const DopamineMenu: React.FC = () => {
  const { dopamineMenu, useDopamineItem, addDopamineItem, ollamaConnected } = useAppStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'quick' | 'medium' | 'long'>('all');
  const [energyFilter, setEnergyFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all');

  // New item form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<DopamineMenuItem['category']>('quick');
  const [newDuration, setNewDuration] = useState(5);
  const [newEnergy, setNewEnergy] = useState<DopamineMenuItem['energyLevel']>('medium');

  const filteredItems = dopamineMenu.filter((item) => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (energyFilter !== 'all' && item.energyLevel !== energyFilter) return false;
    return true;
  });

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    await addDopamineItem({
      title: newTitle.trim(),
      category: newCategory,
      duration: newDuration,
      energyLevel: newEnergy,
    });

    setNewTitle('');
    setShowAddForm(false);
  };

  const handleUseItem = async (item: DopamineMenuItem) => {
    await useDopamineItem(item.id);
    alert(`Go do it! 🎉\n\n${item.title}\n\nDuration: ~${item.duration} min`);
  };

  const getRandomItem = () => {
    const items = filteredItems.length > 0 ? filteredItems : dopamineMenu;
    const randomIndex = Math.floor(Math.random() * items.length);
    return items[randomIndex];
  };

  const handleRandom = () => {
    const item = getRandomItem();
    if (item) {
      handleUseItem(item);
    }
  };

  const getCategoryIcon = (category: DopamineMenuItem['category']) => {
    switch (category) {
      case 'quick':
        return '⚡';
      case 'medium':
        return '☕';
      case 'long':
        return '🌴';
    }
  };

  const getEnergyIcon = (energy: DopamineMenuItem['energyLevel']) => {
    switch (energy) {
      case 'low':
        return '🪫';
      case 'medium':
        return '🔋';
      case 'high':
        return '⚡';
    }
  };

  return (
    <Window
      title="Dopamine Menu"
      icon="🍭"
      fullscreen
      statusBar={
        <>
          <p className="status-bar-field">
            Activities: {dopamineMenu.length}
          </p>
          <p className="status-bar-field">
            Filtered: {filteredItems.length}
          </p>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Random Button */}
        <button
          onClick={handleRandom}
          style={{
            padding: '16px',
            fontSize: '16px',
            fontWeight: 'bold',
            background: 'linear-gradient(180deg, #f0f0f0 0%, #c0c0c0 100%)',
          }}
          className="pulse"
        >
          🎲 I'M STUCK - PICK FOR ME!
        </button>

        {/* Filters */}
        <fieldset>
          <legend>Filters</legend>
          <div
            style={{
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <div className="field-row">
              <label>Time:</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as typeof selectedCategory)}
              >
                <option value="all">All</option>
                <option value="quick">⚡ Quick (1-3 min)</option>
                <option value="medium">☕ Medium (5-10 min)</option>
                <option value="long">🌴 Long (15+ min)</option>
              </select>
            </div>
            <div className="field-row">
              <label>Energy:</label>
              <select
                value={energyFilter}
                onChange={(e) => setEnergyFilter(e.target.value as typeof energyFilter)}
              >
                <option value="all">All</option>
                <option value="low">🪫 Low Energy</option>
                <option value="medium">🔋 Medium</option>
                <option value="high">⚡ High Energy</option>
              </select>
            </div>
          </div>
        </fieldset>

        {/* Menu Items */}
        <fieldset>
          <legend>🍭 Menu ({filteredItems.length})</legend>
          <div
            className="list-container"
            style={{ maxHeight: '250px' }}
          >
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="list-item"
                onClick={() => handleUseItem(item)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px',
                }}
              >
                <span style={{ flex: 1 }}>
                  {getCategoryIcon(item.category)} {item.title}
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    color: '#808080',
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'center',
                  }}
                >
                  {getEnergyIcon(item.energyLevel)}
                  <span>{item.duration}m</span>
                  {item.usageCount > 0 && (
                    <span title="Times used">×{item.usageCount}</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </fieldset>

        {/* Add New Item */}
        {!showAddForm ? (
          <button onClick={() => setShowAddForm(true)}>
            ➕ Add Your Own Activity
          </button>
        ) : (
          <fieldset>
            <legend>Add Activity</legend>
            <form onSubmit={handleAddItem}>
              <div className="field-row-stacked">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="What makes you feel good?"
                  style={{ width: '100%' }}
                  autoFocus
                />
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '8px',
                  marginTop: '8px',
                }}
              >
                <div className="field-row-stacked">
                  <label style={{ fontSize: '10px' }}>Time</label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as DopamineMenuItem['category'])
                    }
                  >
                    <option value="quick">Quick</option>
                    <option value="medium">Medium</option>
                    <option value="long">Long</option>
                  </select>
                </div>
                <div className="field-row-stacked">
                  <label style={{ fontSize: '10px' }}>Minutes</label>
                  <input
                    type="number"
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                    min={1}
                    max={60}
                    style={{ width: '100%' }}
                  />
                </div>
                <div className="field-row-stacked">
                  <label style={{ fontSize: '10px' }}>Energy</label>
                  <select
                    value={newEnergy}
                    onChange={(e) =>
                      setNewEnergy(e.target.value as DopamineMenuItem['energyLevel'])
                    }
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button type="submit" disabled={!newTitle.trim()}>
                  Add
                </button>
                <button type="button" onClick={() => setShowAddForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </fieldset>
        )}

        {/* Tips */}
        <fieldset>
          <legend>💡 Why a Dopamine Menu?</legend>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '11px' }}>
            <li>ADHD brains need dopamine to focus</li>
            <li>Quick breaks prevent burnout</li>
            <li>Having options reduces decision fatigue</li>
            <li>Movement and novelty boost dopamine</li>
          </ul>
        </fieldset>
      </div>
    </Window>
  );
};

export default DopamineMenu;
