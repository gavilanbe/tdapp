// Windows 95 Style Window Component
import React from 'react';

interface WindowProps {
  title: string;
  icon?: string;
  children: React.ReactNode;
  onClose?: () => void;
  onMinimize?: () => void;
  onMaximize?: () => void;
  fullscreen?: boolean;
  className?: string;
  statusBar?: React.ReactNode;
}

export const Window: React.FC<WindowProps> = ({
  title,
  icon,
  children,
  onClose,
  onMinimize,
  onMaximize,
  fullscreen = false,
  className = '',
  statusBar,
}) => {
  return (
    <div className={`window ${fullscreen ? 'fullscreen' : ''} ${className}`}>
      <div className="title-bar">
        <div className="title-bar-text">
          {icon && <span>{icon}</span>}
          {title}
        </div>
        <div className="title-bar-controls">
          {onMinimize && (
            <button aria-label="Minimize" onClick={onMinimize}>
              <span style={{ transform: 'translateY(2px)' }}>_</span>
            </button>
          )}
          {onMaximize && (
            <button aria-label="Maximize" onClick={onMaximize}>
              <span>□</span>
            </button>
          )}
          {onClose && (
            <button aria-label="Close" onClick={onClose}>
              <span>×</span>
            </button>
          )}
        </div>
      </div>
      <div className="window-body">{children}</div>
      {statusBar && <div className="status-bar">{statusBar}</div>}
    </div>
  );
};

export default Window;
