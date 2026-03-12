import { useState } from 'react';
import { useGameLoop } from './hooks';
import { Layout } from './components/layout';
import { Dashboard } from './components/dashboard';
import { StaffList } from './components/staff';
import { ProjectList } from './components/project';
import { StaffChat } from './components/modals';
import { Settings } from './components/ui';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  useGameLoop();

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
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default App;
