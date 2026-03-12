/**
 * SpectraNorm Customer Portal - Entry Point
 * portal.spectranorm.com
 * 
 * Voor klanten:
 * - Dashboard kaststatus
 * - Meetgeschiedenis
 * - Certificaten
 * - Locatiebeheer
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import CustomerApp from './CustomerApp';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <CustomerApp />
  </React.StrictMode>
);