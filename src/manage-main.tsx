import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ManageApp } from './manage/ManageApp';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ManageApp />
  </StrictMode>,
);
