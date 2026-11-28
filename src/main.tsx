import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { LanguageProvider } from './context/LanguageContext.tsx';
import { StoreProvider } from './context/StoreContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <StoreProvider>
      <App />
    </StoreProvider>
  </LanguageProvider>
);
