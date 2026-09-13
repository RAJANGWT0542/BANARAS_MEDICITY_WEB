import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from '../hook/AuthContext.jsx';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { BrowserRouter as Router } from 'react-router-dom';
import { store } from './app/store';
import { Provider } from 'react-redux';
import { KAuthProvider } from '../hook/KAuthContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <KAuthProvider>
      <Provider store={store}>
        <Router basename={import.meta.env.BASE_URL}>
          <AuthProvider>
            <App />
            <ToastContainer />
          </AuthProvider>
        </Router>
      </Provider>
    </KAuthProvider>
  </StrictMode>
);
