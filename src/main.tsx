import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { loadPublicConfig } from './lib/publicConfig';
import './styles/index.css';

// Fetched in the background: until it arrives, share links use the browser's own origin,
// which is correct whenever the site and the API share a domain.
void loadPublicConfig();

const container = document.getElementById('root');
if (!container) throw new Error('Root element was not found');

createRoot(container).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
