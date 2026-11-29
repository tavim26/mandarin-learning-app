import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="font-display text-2xl font-semibold text-foreground">
        Mandarin Learning App — rebuilding
      </h1>
    </main>
  </StrictMode>,
);