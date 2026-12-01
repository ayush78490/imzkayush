import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/silkscreen/latin-400.css';
import '@fontsource/silkscreen/latin-700.css';
import '@fontsource/vt323/latin-400.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/window.css';
import './styles/shell.css';
import './styles/apps.css';
import { App } from './App';
import { installHammer } from './effects/hammer';

installHammer();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
