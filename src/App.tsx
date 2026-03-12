import { useState, useEffect } from 'react';
import { useGameLoop, useSound } from './hooks';
import { Layout } from './components/layout';
import { Dashboard } from './components/dashboard';
import { StaffList } from './components/staff';
import { ProjectList } from './components/project';
import { StaffChat, EventModal } from './components/modals';
import { Settings } from './components/ui';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { initSound } = useSound();
  useGameLoop();

  useEffect(() => {
    const handleFirstInteraction = () => {
      initSound();
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    
    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);
    
    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [initSound]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'staff':
        return <StaffList />;
      case 'projects':
        return <ProjectList />;
      case 'chat':
        return <StaffChat />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <>
      <Layout activeTab={activeTab} onTabChange={setActiveTab}>
        {renderContent()}
      </Layout>
      <EventModal />
    </>
  );
}

export default App;
