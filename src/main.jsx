import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import Anatomy from './anatomy.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Anatomy />
  </React.StrictMode>
);
