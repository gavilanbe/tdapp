// TDAPP - ADHD Focus Assistant
import { useEffect } from 'react';
import { useAppStore } from './stores/appStore';

// Features
import { Dashboard } from './components/features/Dashboard';
import { PomodoroTimer } from './components/features/PomodoroTimer';
import { TaskList } from './components/features/TaskList';
import { BrainDump } from './components/features/BrainDump';
import { DopamineMenu } from './components/features/DopamineMenu';
import { MoodCheck } from './components/features/MoodCheck';
import { AIBuddy } from './components/features/AIBuddy';
import { Settings } from './components/features/Settings';
import { Routines } from './components/features/Routines';

// Windows
import { Taskbar } from './components/windows/Taskbar';

// Styles
import './styles/win95.css';

function App() {
  const { currentView, initializeApp, checkOllamaConnection } = useAppStore();

  useEffect(() => {
    initializeApp();

    // Check Ollama connection periodically
    const interval = setInterval(() => {
      checkOllamaConnection();
    }, 30000);

    return () => clearInterval(interval);
  }, [initializeApp, checkOllamaConnection]);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'pomodoro':
        return <PomodoroTimer />;
      case 'tasks':
        return <TaskList />;
      case 'brain-dump':
        return <BrainDump />;
      case 'dopamine-menu':
        return <DopamineMenu />;
      case 'mood':
        return <MoodCheck />;
      case 'ai-buddy':
        return <AIBuddy />;
      case 'settings':
        return <Settings />;
      case 'routines':
        return <Routines />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="desktop">
      {renderView()}
      <Taskbar />
    </div>
  );
}

export default App;
