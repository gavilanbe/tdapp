// Routines - Morning/Evening routines for ADHD
import React, { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { Window } from '../windows/Window';
import type { Routine, RoutineStep } from '../../types';
import { v4 as uuid } from 'uuid';

export const Routines: React.FC = () => {
  const { routines, saveRoutine, completeRoutineStep } = useAppStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState<Routine['type']>('morning');
  const [formSteps, setFormSteps] = useState<RoutineStep[]>([]);
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepDuration, setNewStepDuration] = useState(5);

  const handleAddStep = () => {
    if (!newStepTitle.trim()) return;
    setFormSteps([
      ...formSteps,
      {
        id: uuid(),
        title: newStepTitle.trim(),
        duration: newStepDuration,
        order: formSteps.length,
        completed: false,
        isOptional: false,
      },
    ]);
    setNewStepTitle('');
    setNewStepDuration(5);
  };

  const handleRemoveStep = (stepId: string) => {
    setFormSteps(formSteps.filter((s) => s.id !== stepId));
  };

  const handleSaveRoutine = async () => {
    if (!formName.trim() || formSteps.length === 0) return;

    const routine: Routine = {
      id: editingRoutine?.id || uuid(),
      name: formName.trim(),
      type: formType,
      steps: formSteps,
      days: [0, 1, 2, 3, 4, 5, 6], // All days by default
      streak: editingRoutine?.streak || 0,
      lastCompleted: editingRoutine?.lastCompleted,
    };

    await saveRoutine(routine);
    resetForm();
  };

  const resetForm = () => {
    setFormName('');
    setFormType('morning');
    setFormSteps([]);
    setNewStepTitle('');
    setEditingRoutine(null);
    setShowAddForm(false);
  };

  const handleEditRoutine = (routine: Routine) => {
    setFormName(routine.name);
    setFormType(routine.type);
    setFormSteps([...routine.steps]);
    setEditingRoutine(routine);
    setShowAddForm(true);
  };

  const handleStartRoutine = (routine: Routine) => {
    // Reset all steps to incomplete
    const resetSteps = routine.steps.map((s) => ({ ...s, completed: false }));
    saveRoutine({ ...routine, steps: resetSteps });
  };

  const getTypeIcon = (type: Routine['type']) => {
    switch (type) {
      case 'morning':
        return '🌅';
      case 'evening':
        return '🌙';
      case 'work':
        return '💼';
      case 'custom':
        return '⭐';
    }
  };

  const getTotalDuration = (steps: RoutineStep[]) => {
    return steps.reduce((sum, s) => sum + s.duration, 0);
  };

  return (
    <Window
      title="Routines"
      icon="🎯"
      fullscreen
      statusBar={
        <>
          <p className="status-bar-field">
            Routines: {routines.length}
          </p>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Add/Edit Form */}
        {showAddForm ? (
          <fieldset>
            <legend>{editingRoutine ? 'Edit Routine' : 'New Routine'}</legend>
            <div className="field-row-stacked">
              <label>Name</label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g., Morning Startup"
                style={{ width: '100%' }}
              />
            </div>
            <div className="field-row" style={{ marginTop: '8px' }}>
              <label>Type:</label>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value as Routine['type'])}
              >
                <option value="morning">🌅 Morning</option>
                <option value="evening">🌙 Evening</option>
                <option value="work">💼 Work</option>
                <option value="custom">⭐ Custom</option>
              </select>
            </div>

            {/* Steps */}
            <fieldset style={{ marginTop: '12px' }}>
              <legend>Steps ({formSteps.length})</legend>
              {formSteps.length > 0 && (
                <div
                  className="list-container"
                  style={{ maxHeight: '150px', marginBottom: '8px' }}
                >
                  {formSteps.map((step, index) => (
                    <div
                      key={step.id}
                      className="list-item"
                      style={{ justifyContent: 'space-between' }}
                    >
                      <span>
                        {index + 1}. {step.title}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '10px', color: '#808080' }}>
                          {step.duration}m
                        </span>
                        <button
                          onClick={() => handleRemoveStep(step.id)}
                          style={{ fontSize: '10px', padding: '2px 4px' }}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: '4px' }}>
                <input
                  type="text"
                  value={newStepTitle}
                  onChange={(e) => setNewStepTitle(e.target.value)}
                  placeholder="Step name"
                  style={{ flex: 1 }}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddStep()}
                />
                <input
                  type="number"
                  value={newStepDuration}
                  onChange={(e) => setNewStepDuration(Number(e.target.value))}
                  min={1}
                  max={60}
                  style={{ width: '50px' }}
                />
                <span style={{ alignSelf: 'center', fontSize: '10px' }}>min</span>
                <button onClick={handleAddStep}>+</button>
              </div>
            </fieldset>

            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
              <button
                onClick={handleSaveRoutine}
                disabled={!formName.trim() || formSteps.length === 0}
              >
                Save
              </button>
              <button onClick={resetForm}>Cancel</button>
            </div>
          </fieldset>
        ) : (
          <button
            onClick={() => setShowAddForm(true)}
            style={{ padding: '12px', fontSize: '14px' }}
          >
            ➕ Create New Routine
          </button>
        )}

        {/* Routines List */}
        {routines.length > 0 ? (
          <fieldset>
            <legend>🎯 Your Routines</legend>
            <div className="list-container" style={{ maxHeight: '300px' }}>
              {routines.map((routine) => (
                <RoutineCard
                  key={routine.id}
                  routine={routine}
                  onEdit={() => handleEditRoutine(routine)}
                  onStart={() => handleStartRoutine(routine)}
                  onCompleteStep={(stepId) =>
                    completeRoutineStep(routine.id, stepId)
                  }
                  getTypeIcon={getTypeIcon}
                  getTotalDuration={getTotalDuration}
                />
              ))}
            </div>
          </fieldset>
        ) : (
          !showAddForm && (
            <div
              style={{
                textAlign: 'center',
                padding: '32px',
                color: '#808080',
              }}
            >
              <p style={{ fontSize: '32px', margin: '0 0 8px 0' }}>🎯</p>
              <p style={{ margin: 0 }}>No routines yet!</p>
              <p style={{ margin: '4px 0 0 0', fontSize: '11px' }}>
                Create routines to build consistent habits.
              </p>
            </div>
          )
        )}

        {/* Tips */}
        <fieldset>
          <legend>💡 Routine Tips for ADHD</legend>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '11px' }}>
            <li>Keep routines short (5-7 steps max)</li>
            <li>Do the same thing in the same order</li>
            <li>Link new habits to existing ones</li>
            <li>Reward yourself for completing routines</li>
          </ul>
        </fieldset>
      </div>
    </Window>
  );
};

interface RoutineCardProps {
  routine: Routine;
  onEdit: () => void;
  onStart: () => void;
  onCompleteStep: (stepId: string) => void;
  getTypeIcon: (type: Routine['type']) => string;
  getTotalDuration: (steps: RoutineStep[]) => number;
}

const RoutineCard: React.FC<RoutineCardProps> = ({
  routine,
  onEdit,
  onStart,
  onCompleteStep,
  getTypeIcon,
  getTotalDuration,
}) => {
  const [expanded, setExpanded] = useState(false);
  const completedSteps = routine.steps.filter((s) => s.completed).length;
  const progress = (completedSteps / routine.steps.length) * 100;
  const isComplete = completedSteps === routine.steps.length;

  return (
    <div
      style={{
        borderBottom: '1px solid #c0c0c0',
        background: expanded ? '#f0f0f0' : 'transparent',
      }}
    >
      <div
        className="list-item"
        onClick={() => setExpanded(!expanded)}
        style={{ cursor: 'pointer', padding: '8px' }}
      >
        <span style={{ marginRight: '4px' }}>{getTypeIcon(routine.type)}</span>
        <span style={{ flex: 1, fontWeight: 'bold' }}>{routine.name}</span>
        <span style={{ fontSize: '10px', color: '#808080', marginRight: '8px' }}>
          {getTotalDuration(routine.steps)}m
        </span>
        {routine.streak > 0 && (
          <span style={{ fontSize: '10px' }}>🔥{routine.streak}</span>
        )}
        <span style={{ marginLeft: '8px' }}>{expanded ? '▼' : '▶'}</span>
      </div>

      {expanded && (
        <div style={{ padding: '8px 8px 12px 8px', background: '#f0f0f0' }}>
          {/* Progress */}
          <div className="progress-container" style={{ height: '12px', marginBottom: '8px' }}>
            <div
              className="progress-bar"
              style={{
                width: `${progress}%`,
                background: isComplete ? '#00aa00' : undefined,
              }}
            />
          </div>
          <p style={{ margin: '0 0 8px 0', fontSize: '10px', color: '#808080' }}>
            {completedSteps}/{routine.steps.length} steps completed
          </p>

          {/* Steps */}
          {routine.steps.map((step) => (
            <div key={step.id} className="field-row" style={{ fontSize: '11px' }}>
              <input
                type="checkbox"
                checked={step.completed}
                onChange={() => onCompleteStep(step.id)}
              />
              <span
                style={{
                  textDecoration: step.completed ? 'line-through' : 'none',
                  opacity: step.completed ? 0.6 : 1,
                  flex: 1,
                }}
              >
                {step.title}
              </span>
              <span style={{ fontSize: '9px', color: '#808080' }}>
                {step.duration}m
              </span>
            </div>
          ))}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '4px', marginTop: '8px' }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onStart();
              }}
              style={{ fontSize: '10px', padding: '2px 8px' }}
            >
              🔄 Restart
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              style={{ fontSize: '10px', padding: '2px 8px' }}
            >
              ✏️ Edit
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Routines;
