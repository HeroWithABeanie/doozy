import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import App from './app/App';
import './index.css';

let updateServiceWorker: (reload?: boolean) => Promise<void>;
updateServiceWorker = registerSW({
  onNeedRefresh: () => {
    if (window.confirm('A new version of Doozy is available. Reload to update?')) {
      void updateServiceWorker(true);
    }
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>
);
