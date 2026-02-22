import React, { createContext, useContext, useState, useCallback } from 'react';
import type { Alert, Incident, Endpoint, Playbook, Report, User, UserRole } from '@/types';

interface DataContextType {
  user: User | null;
  login: (username: string, password: string) => User | null;
  logout: () => void;
  alerts: Alert[];
  incidents: Incident[];
  endpoints: Endpoint[];
  playbooks: Playbook[];
  reports: Report[];
  addAlert: (alert: Alert) => void;
  updateAlertStatus: (id: string, status: Alert['status']) => void;
  updateIncidentStatus: (id: string, status: Incident['status']) => void;
  togglePlaybook: (id: string) => void;
  getAlertsBySeverity: () => { critical: number; high: number; medium: number; low: number };
  getEndpointStats: () => { online: number; offline: number; warning: number };
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const mockUsers: { username: string; password: string; role: UserRole; name: string }[] = [
  { username: 'admin', password: '00000000', role: 'admin', name: 'Administrator' },
  { username: 'soc', password: '00000000', role: 'soc', name: 'SOC Analyst' },
  { username: 'user', password: '00000000', role: 'user', name: 'Security User' },
];

const initialAlerts: Alert[] = [
  {
    id: 'ALT-001',
    severity: 'critical',
    timestamp: '2024-01-15T09:23:45Z',
    host: 'WS-DEV-042',
    threatName: 'Ransomware.BitLocker.Dropper',
    status: 'investigating',
    user: 'john.doe',
    description: 'Suspicious encryption activity detected on multiple files',
    evidence: ['File encryption pattern match', 'Registry modification', 'Network connection to C2'],
    iocs: [
      { type: 'ip', value: '185.220.101.42' },
      { type: 'hash', value: 'a3f5c8e9d2b1...' },
    ],
    mitreTactic: 'Impact',
    mitreTechnique: 'T1486 - Data Encrypted for Impact',
  },
  {
    id: 'ALT-002',
    severity: 'high',
    timestamp: '2024-01-15T08:15:22Z',
    host: 'SRV-DB-01',
    threatName: 'PowerShell.Empire.Agent',
    status: 'new',
    user: 'system',
    description: 'Encoded PowerShell command execution detected',
    evidence: ['Base64 encoded command', 'Suspicious network connection'],
    mitreTactic: 'Execution',
    mitreTechnique: 'T1059.001 - PowerShell',
  },
  {
    id: 'ALT-003',
    severity: 'medium',
    timestamp: '2024-01-15T07:45:10Z',
    host: 'WS-MKT-018',
    threatName: 'Adware.BrowserHijacker',
    status: 'contained',
    user: 'jane.smith',
    description: 'Browser extension modifying search settings',
  },
  {
    id: 'ALT-004',
    severity: 'low',
    timestamp: '2024-01-15T06:30:00Z',
    host: 'WS-HR-007',
    threatName: 'PUP.Toolbar.Installer',
    status: 'resolved',
    user: 'mike.johnson',
  },
  {
    id: 'ALT-005',
    severity: 'critical',
    timestamp: '2024-01-15T05:12:33Z',
    host: 'SRV-DC-01',
    threatName: 'LateralMovement.PSExec',
    status: 'investigating',
    user: 'admin',
    description: 'Suspicious service installation on domain controller',
    evidence: ['PSExec usage detected', 'Service creation event', 'Authentication anomaly'],
    mitreTactic: 'Lateral Movement',
    mitreTechnique: 'T1021.002 - SMB/Windows Admin Shares',
  },
  {
    id: 'ALT-006',
    severity: 'high',
    timestamp: '2024-01-15T04:55:18Z',
    host: 'WS-ENG-031',
    threatName: 'Malware.CobaltStrike.Beacon',
    status: 'new',
    user: 'dev.team',
    description: 'Cobalt Strike beacon pattern detected',
    evidence: ['Malleable C2 profile match', 'Jitter pattern analysis'],
    iocs: [
      { type: 'domain', value: 'update-service.biz' },
      { type: 'ip', value: '192.168.1.100' },
    ],
  },
];

const initialIncidents: Incident[] = [
  {
    id: 'INC-001',
    title: 'Ransomware Attack on Development Network',
    severity: 'critical',
    status: 'investigating',
    createdAt: '2024-01-15T09:23:45Z',
    assignedTo: 'SOC Team Alpha',
    alerts: ['ALT-001'],
    timeline: [
      { id: 't1', timestamp: '09:23:45', event: 'Initial Detection', description: 'Ransomware dropper detected' },
      { id: 't2', timestamp: '09:24:12', event: 'File Encryption', description: 'Multiple files encrypted' },
      { id: 't3', timestamp: '09:25:00', event: 'Network Connection', description: 'C2 communication established' },
      { id: 't4', timestamp: '09:30:00', event: 'Alert Escalated', description: 'Incident created' },
    ],
    processTree: [
      {
        id: 'p1',
        name: 'explorer.exe',
        pid: 4528,
        children: [
          {
            id: 'p2',
            name: 'powershell.exe',
            pid: 8912,
            parentId: 'p1',
            children: [
              { id: 'p3', name: 'malware.exe', pid: 10234, parentId: 'p2' },
            ],
          },
        ],
      },
    ],
    type: ''
  },
  {
    id: 'INC-002',
    title: 'PowerShell Empire Activity',
    severity: 'high',
    status: 'new',
    createdAt: '2024-01-15T08:15:22Z',
    alerts: ['ALT-002'],
    type: ''
  },
  {
    id: 'INC-003',
    title: 'Browser Hijacker Infection',
    severity: 'medium',
    status: 'contained',
    createdAt: '2024-01-15T07:45:10Z',
    assignedTo: 'IT Support',
    alerts: ['ALT-003'],
    type: ''
  },
  {
    id: 'INC-004',
    title: 'Domain Controller Lateral Movement',
    severity: 'critical',
    status: 'investigating',
    createdAt: '2024-01-15T05:12:33Z',
    assignedTo: 'Incident Response Team',
    alerts: ['ALT-005'],
    type: ''
  },
];

const initialEndpoints: Endpoint[] = [
  { id: 'EP-001', hostname: 'WS-DEV-042', ip: '10.0.1.42', os: 'Windows 11', status: 'warning', riskScore: 87, lastSeen: '2024-01-15T09:23:45Z', user: 'john.doe' },
  { id: 'EP-002', hostname: 'SRV-DB-01', ip: '10.0.10.5', os: 'Windows Server 2022', status: 'online', riskScore: 23, lastSeen: '2024-01-15T09:30:00Z' },
  { id: 'EP-003', hostname: 'WS-MKT-018', ip: '10.0.2.18', os: 'macOS 14.2', status: 'online', riskScore: 45, lastSeen: '2024-01-15T09:28:00Z', user: 'jane.smith' },
  { id: 'EP-004', hostname: 'WS-HR-007', ip: '10.0.2.7', os: 'Windows 10', status: 'online', riskScore: 12, lastSeen: '2024-01-15T09:29:00Z', user: 'mike.johnson' },
  { id: 'EP-005', hostname: 'SRV-DC-01', ip: '10.0.10.1', os: 'Windows Server 2019', status: 'warning', riskScore: 92, lastSeen: '2024-01-15T09:25:00Z' },
  { id: 'EP-006', hostname: 'WS-ENG-031', ip: '10.0.1.31', os: 'Ubuntu 22.04', status: 'online', riskScore: 34, lastSeen: '2024-01-15T09:27:00Z', user: 'dev.team' },
  { id: 'EP-007', hostname: 'WS-SALES-012', ip: '10.0.3.12', os: 'Windows 11', status: 'offline', riskScore: 8, lastSeen: '2024-01-14T18:00:00Z', user: 'sales.team' },
  { id: 'EP-008', hostname: 'SRV-WEB-02', ip: '10.0.10.12', os: 'Ubuntu 22.04', status: 'online', riskScore: 15, lastSeen: '2024-01-15T09:30:00Z' },
];

const initialPlaybooks: Playbook[] = [
  {
    id: 'PB-001',
    name: 'Isolate Host on Ransomware Detection',
    description: 'Automatically isolate endpoint when ransomware is detected',
    enabled: true,
    triggers: ['Ransomware detection'],
    actions: ['Isolate endpoint', 'Create incident', 'Notify SOC team'],
  },
  {
    id: 'PB-002',
    name: 'Block Malicious IP',
    description: 'Block IP addresses identified as malicious',
    enabled: true,
    triggers: ['Malicious IP connection'],
    actions: ['Add to firewall blocklist', 'Create alert'],
  },
  {
    id: 'PB-003',
    name: 'Kill Suspicious PowerShell',
    description: 'Terminate encoded PowerShell processes',
    enabled: false,
    triggers: ['Encoded PowerShell detected'],
    actions: ['Kill process', 'Collect memory dump', 'Create alert'],
  },
  {
    id: 'PB-004',
    name: 'Reset Compromised Credentials',
    description: 'Force password reset for compromised accounts',
    enabled: true,
    triggers: ['Credential compromise detected'],
    actions: ['Force password reset', 'Revoke sessions', 'Notify user'],
  },
  {
    id: 'PB-005',
    name: 'Collect Forensic Artifacts',
    description: 'Automatically collect forensic data for critical alerts',
    enabled: false,
    triggers: ['Critical severity alert'],
    actions: ['Collect memory dump', 'Capture network traffic', 'Save event logs'],
  },
];

const initialReports: Report[] = [
  { id: 'RPT-001', name: 'Monthly Threat Intelligence Report', generatedAt: '2024-01-01T00:00:00Z', status: 'ready', size: '2.4 MB' },
  { id: 'RPT-002', name: 'Q4 Security Posture Assessment', generatedAt: '2024-01-05T00:00:00Z', status: 'ready', size: '5.1 MB' },
  { id: 'RPT-003', name: 'Incident Response Summary', generatedAt: '2024-01-10T00:00:00Z', status: 'ready', size: '1.8 MB' },
  { id: 'RPT-004', name: 'Compliance Audit Report', generatedAt: '2024-01-15T00:00:00Z', status: 'generating' },
];

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents);
  const [endpoints] = useState<Endpoint[]>(initialEndpoints);
  const [playbooks, setPlaybooks] = useState<Playbook[]>(initialPlaybooks);
  const [reports] = useState<Report[]>(initialReports);

  const login = useCallback((username: string, password: string): User | null => {
    const foundUser = mockUsers.find(
      (u) => u.username === username && u.password === password
    );
    if (foundUser) {
      const userData: User = {
        id: `USR-${foundUser.username}`,
        username: foundUser.username,
        role: foundUser.role,
        name: foundUser.name,
        lastLogin: new Date().toISOString(),
      };
      setUser(userData);
      return userData;
    }
    return null;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const addAlert = useCallback((alert: Alert) => {
    setAlerts((prev) => [alert, ...prev]);
  }, []);

  const updateAlertStatus = useCallback((id: string, status: Alert['status']) => {
    setAlerts((prev) =>
      prev.map((alert) => (alert.id === id ? { ...alert, status } : alert))
    );
  }, []);

  const updateIncidentStatus = useCallback((id: string, status: Incident['status']) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id ? { ...inc, status } : inc))
    );
  }, []);

  const togglePlaybook = useCallback((id: string) => {
    setPlaybooks((prev) =>
      prev.map((pb) => (pb.id === id ? { ...pb, enabled: !pb.enabled } : pb))
    );
  }, []);

  const getAlertsBySeverity = useCallback(() => {
    return alerts.reduce(
      (acc, alert) => {
        acc[alert.severity]++;
        return acc;
      },
      { critical: 0, high: 0, medium: 0, low: 0 }
    );
  }, [alerts]);

  const getEndpointStats = useCallback(() => {
    return endpoints.reduce(
      (acc, ep) => {
        acc[ep.status]++;
        return acc;
      },
      { online: 0, offline: 0, warning: 0 }
    );
  }, [endpoints]);

  return (
    <DataContext.Provider
      value={{
        user,
        login,
        logout,
        alerts,
        incidents,
        endpoints,
        playbooks,
        reports,
        addAlert,
        updateAlertStatus,
        updateIncidentStatus,
        togglePlaybook,
        getAlertsBySeverity,
        getEndpointStats,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
