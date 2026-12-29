import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { legacyHashPath } from './utils/routing';

const legacyPath = legacyHashPath(window.location.hash, window.location.origin);
if (legacyPath) {
  window.history.replaceState(window.history.state, '', legacyPath);
}

// Required for proper rendering in React 18+
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);