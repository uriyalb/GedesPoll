import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ViewerApp } from './ViewerApp';
import './styles.css';

// Old address of the manage screen.
if (window.location.hash === '#/manage') window.location.replace('./manage/');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ViewerApp />
  </StrictMode>,
);
