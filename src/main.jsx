import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './store';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Quality from './pages/Quality';
import Activation from './pages/Activation';
import ReadinessMap from './pages/ReadinessMap';
import Issues from './pages/Issues';
import Reports from './pages/Reports';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="quality" element={<Quality />} />
            <Route path="activation" element={<Activation />} />
            <Route path="map" element={<ReadinessMap />} />
            <Route path="issues" element={<Issues />} />
            <Route path="reports" element={<Reports />} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  </React.StrictMode>
);
