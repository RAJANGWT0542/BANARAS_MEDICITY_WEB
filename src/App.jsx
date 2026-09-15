import React from 'react';
import LoginWrapper from '../Auth/LoginWrapper';
import backgroundImage from '../src/assets/bg.jpg';
import { isAdminUser, useAuth } from '../hook/AuthContext';
import MainHome from '../src/HRMSADMIN/Home/MainHome';
import GlobalLoader from './components/GlobalLoader';
import { useKAuth } from '../hook/KAuthContext';
import KaizenMainHome from './Kaizen/KaizenMainHome';

function App() {
  const { token, user, loading } = useAuth();
  const { Kuser } = useKAuth();

  // console.log('KUser in App.jsx:', Kuser);

  if (loading) {
    return <GlobalLoader fullScreen message="Loading your session..." />;
  }

  // Kaizen User login
  if (Kuser?.audience === 'User') {
    return <KaizenMainHome />;
  }

  // HRMS Admin login
  if (token && isAdminUser(user)) {
    return <MainHome />;
  }

  // No authenticated user
  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="min-h-screen w-full bg-black/50 backdrop-blur-sm">
        <LoginWrapper />
      </div>
    </div>
  );
}

export default App;
