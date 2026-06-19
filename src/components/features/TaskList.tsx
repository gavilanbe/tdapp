// Task List with ADHD-friendly features
import React, { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { Window } from '../windows/Window';
import type { Task, Subtask } from '../../types';
import { v4 as uuid } from 'uuid';

export const TaskList: React.FC = () => {
  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    completeSubtask,
    breakdownTaskWithAI,
    ollamaConnected,
  } = useAppStore();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Task['priority']>('medium');
  const [expandedTask, setExpandedTask] = useState<string | null>(null);
  const [breakingDown, setBreakingDown] = useState<string | null>(null);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    await addTask({
      title: newTitle.trim(),
      subtasks: [],
      priority: newPriority,
      status: 'pending',
      estimatedPomodoros: 1,
      completedPomodoros: 0,
      tags: [],
    });

    setNewTitle('');
    setShowAddForm(false);
  };

  const handleBreakdown = async (taskId: string) => {
    setBreakingDown(taskId);
    await breakdownTaskWithAI(taskId);
    setBreakingDown(null);
  };

  const toggleTaskStatus = async (task: Task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    await updateTask(task.id, { status: newStatus });
  };

  const pendingTasks = tasks.filter((t) => t.status !== 'completed');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
  const sortedTasks = [...pendingTasks].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  const getPriorityIcon = (priority: Task['priority']) => {
    switch (priority) {
      case 'urgent':
        return '🔴';
      case 'high':
        return '🟠';
      case 'medium':
        return '🟡';
      case 'low':
        return '🟢';
    }
  };

  return (
    <Window
      title="Task Manager"
      icon="📋"
      fullscreen
      statusBar={
        <>
          <p className="status-bar-field">
            Pending: {pendingTasks.length}
          </p>
          <p className="status-bar-field">
            Completed: {completedTasks.length}
          </p>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Add Task Button/Form */}
        {!showAddForm ? (
          <button
            onClick={() => setShowAddForm(true)}
            style={{ padding: '12px', fontSize: '14px' }}
          >
            ➕ Add New Task
          </button>
        ) : (
          <fieldset>
            <legend>New Task</legend>
            <form onSubmit={handleAddTask}>
              <div className="field-row-stacked">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="What needs to be done?"
                  style={{ width: '100%' }}
                  autoFocus
                />
              </div>
              <div className="field-row" style={{ marginTop: '8px' }}>
                <label>Priority:</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as Task['priority'])}
                >
                  <option value="low">🟢 Low</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="high">🟠 High</option>
                  <option value="urgent">🔴 Urgent</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button type="submit" disabled={!newTitle.trim()}>
                  Add Task
                </button>
                <button type="button" onClick={() => setShowAddForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </fieldset>
        )}

        {/* Pending Tasks */}
        <fieldset>
          <legend>📋 Tasks ({sortedTasks.length})</legend>
          {sortedTasks.length === 0 ? (
            <p style={{ margin: 0, color: '#808080', textAlign: 'center' }}>
              No tasks yet! Add one to get started.
            </p>
          ) : (
            <div className="list-container" style={{ maxHeight: '300px' }}>
              {sortedTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  expanded={expandedTask === task.id}
                  onToggleExpand={() =>
                    setExpandedTask(expandedTask === task.id ? null : task.id)
                  }
                  onToggleComplete={() => toggleTaskStatus(task)}
                  onDelete={() => deleteTask(task.id)}
                  onBreakdown={() => handleBreakdown(task.id)}
                  onCompleteSubtask={(subtaskId) =>
                    completeSubtask(task.id, subtaskId)
                  }
                  isBreakingDown={breakingDown === task.id}
                  ollamaConnected={ollamaConnected}
                  getPriorityIcon={getPriorityIcon}
                />
              ))}
            </div>
          )}
        </fieldset>

        {/* Completed Tasks */}
        {completedTasks.length > 0 && (
          <details>
            <summary style={{ cursor: 'pointer' }}>
              ✅ Completed ({completedTasks.length})
            </summary>
            <div
              className="list-container"
              style={{ maxHeight: '150px', marginTop: '8px' }}
            >
              {completedTasks.map((task) => (
                <div
                  key={task.id}
                  className="list-item"
                  style={{ opacity: 0.6 }}
                >
                  <input
                    type="checkbox"
                    checked
                    onChange={() => toggleTaskStatus(task)}
                  />
                  <span style={{ textDecoration: 'line-through' }}>
                    {task.title}
                  </span>
                </div>
              ))}
            </div>
          </details>
        )}

        {/* ADHD Tips */}
        <fieldset>
          <legend>💡 ADHD Task Tips</legend>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '11px' }}>
            <li>Break big tasks into tiny steps (use AI!)</li>
            <li>Start with the easiest subtask to build momentum</li>
            <li>Can't start? Make the first step ridiculously small</li>
            <li>Done is better than perfect</li>
          </ul>
        </fieldset>
      </div>
    </Window>
  );
};

interface TaskItemProps {
  task: Task;
  expanded: boolean;
  onToggleExpand: () => void;
  onToggleComplete: () => void;
  onDelete: () => void;
  onBreakdown: () => void;
  onCompleteSubtask: (subtaskId: string) => void;
  isBreakingDown: boolean;
  ollamaConnected: boolean;
  getPriorityIcon: (priority: Task['priority']) => string;
}

const TaskItem: React.FC<TaskItemProps> = ({
  task,
  expanded,
  onToggleExpand,
  onToggleComplete,
  onDelete,
  onBreakdown,
  onCompleteSubtask,
  isBreakingDown,
  ollamaConnected,
  getPriorityIcon,
}) => {
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;

  return (
    <div
      style={{
        borderBottom: '1px solid #c0c0c0',
        background: expanded ? '#f0f0f0' : 'transparent',
      }}
    >
      <div
        className="list-item"
        onClick={onToggleExpand}
        style={{ cursor: 'pointer' }}
      >
        <input
          type="checkbox"
          checked={task.status === 'completed'}
          onChange={(e) => {
            e.stopPropagation();
            onToggleComplete();
          }}
        />
        <span style={{ marginRight: '4px' }}>{getPriorityIcon(task.priority)}</span>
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
        {task.subtasks.length > 0 && (
          <span style={{ fontSize: '10px', color: '#808080' }}>
            {completedSubtasks}/{task.subtasks.length}
          </span>
        )}
        <span>{expanded ? '▼' : '▶'}</span>
      </div>

      {expanded && (
        <div style={{ padding: '8px 8px 8px 28px', background: '#f0f0f0' }}>
          {/* Subtasks */}
          {task.subtasks.length > 0 && (
            <div style={{ marginBottom: '8px' }}>
              {task.subtasks
                .sort((a, b) => a.order - b.order)
                .map((subtask) => (
                  <div
                    key={subtask.id}
                    className="field-row"
                    style={{ fontSize: '11px' }}
                  >
                    <input
                      type="checkbox"
                      checked={subtask.completed}
                      onChange={() => onCompleteSubtask(subtask.id)}
                    />
                    <span
                      style={{
                        textDecoration: subtask.completed
                          ? 'line-through'
                          : 'none',
                        opacity: subtask.completed ? 0.6 : 1,
                      }}
                    >
                      {subtask.title}
                    </span>
                  </div>
                ))}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {ollamaConnected && task.subtasks.length < 3 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onBreakdown();
                }}
                disabled={isBreakingDown}
                style={{ fontSize: '10px', padding: '2px 6px' }}
              >
                {isBreakingDown ? 'Breaking down...' : '🤖 Break it down'}
              </button>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              style={{ fontSize: '10px', padding: '2px 6px' }}
            >
              🗑️ Delete
            </button>
          </div>

          {task.aiGenerated && (
            <p
              style={{
                margin: '8px 0 0 0',
                fontSize: '10px',
                color: '#808080',
              }}
            >
              ✨ Subtasks generated by AI
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskList;
