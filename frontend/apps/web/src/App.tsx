/**
 * @fileoverview ROOT APP COMPONENT & ROUTER CONFIGURATION
 * Enterprise routing tree configuring 8 dashboards, 13 operational modules, and RBAC auth guards.
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';

// 8 Security Dashboards
import ExecutiveDashboard from './pages/ExecutiveDashboard';
import SOCDashboard from './pages/SOCDashboard';
import IncidentResponseDashboard from './pages/IncidentResponseDashboard';
import VulnerabilityDashboard from './pages/VulnerabilityDashboard';
import ThreatIntelDashboard from './pages/ThreatIntelDashboard';
import ComplianceDashboard from './pages/ComplianceDashboard';
import RiskManagementDashboard from './pages/RiskManagementDashboard';
import AssetSecurityDashboard from './pages/AssetSecurityDashboard';

// Operational & Governance Pages
import IncidentsPage from './pages/IncidentsPage';
import ThreatsPage from './pages/ThreatsPage';
import VulnerabilitiesPage from './pages/VulnerabilitiesPage';
import AssetsPage from './pages/AssetsPage';
import AlertsPage from './pages/AlertsPage';
import SIEMEventsPage from './pages/SIEMEventsPage';
import ThreatIntelPage from './pages/ThreatIntelPage';
import CompliancePage from './pages/CompliancePage';
import PoliciesPage from './pages/PoliciesPage';
import RiskManagementPage from './pages/RiskManagementPage';
import ReportsPage from './pages/ReportsPage';
import UsersPage from './pages/UsersPage';
import AuditLogsPage from './pages/AuditLogsPage';

export const App: React.FC = () => {
  return (
    <Routes>
      {/* Public Authentication Route */}
      <Route path="/login" element={<Login />} />

      {/* Protected Enterprise Console */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/dashboards/executive" replace />} />

        {/* 8 Security Dashboards */}
        <Route path="dashboards/executive" element={<ExecutiveDashboard />} />
        <Route path="dashboards/soc" element={<SOCDashboard />} />
        <Route path="dashboards/incident-response" element={<IncidentResponseDashboard />} />
        <Route path="dashboards/vulnerabilities" element={<VulnerabilityDashboard />} />
        <Route path="dashboards/threat-intel" element={<ThreatIntelDashboard />} />
        <Route path="dashboards/compliance" element={<ComplianceDashboard />} />
        <Route path="dashboards/risk" element={<RiskManagementDashboard />} />
        <Route path="dashboards/assets" element={<AssetSecurityDashboard />} />

        {/* Operational Modules */}
        <Route path="incidents" element={<IncidentsPage />} />
        <Route path="threats" element={<ThreatsPage />} />
        <Route path="vulnerabilities" element={<VulnerabilitiesPage />} />
        <Route path="assets" element={<AssetsPage />} />
        <Route path="alerts" element={<AlertsPage />} />
        <Route path="events" element={<SIEMEventsPage />} />

        {/* Intelligence, GRC, Governance */}
        <Route path="intel" element={<ThreatIntelPage />} />
        <Route path="compliance" element={<CompliancePage />} />
        <Route path="policies" element={<PoliciesPage />} />
        <Route path="risks" element={<RiskManagementPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="audit" element={<AuditLogsPage />} />

        {/* Administration */}
        <Route path="users" element={<UsersPage />} />

        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/dashboards/executive" replace />} />
      </Route>
    </Routes>
  );
};
export default App;
