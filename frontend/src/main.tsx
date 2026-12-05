import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { TakeHomePage } from './features/explainer/PatientWindow';
import { TAKE_HOME } from './features/explainer/takeHome';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import './style.css';
// a take-home link (from the QR code) shows only the patient sheet; its data is after "#" and never reaches the server
const takeHome = location.hash.startsWith(TAKE_HOME);
createRoot(document.getElementById('root')!).render(<React.StrictMode>{takeHome ? <TakeHomePage hash={location.hash} /> : <App />}</React.StrictMode>);
