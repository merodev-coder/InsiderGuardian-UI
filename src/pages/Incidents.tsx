import { useState, useMemo } from 'react';
import {
  Search,
  Bell,
  Filter,
  Monitor,
  ExternalLink,
  X,
  List,
  Activity,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Search as SearchIcon
} from 'lucide-react';

type Incident = {
  id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'new' | 'investigating' | 'contained' | 'resolved';
  type: 'auto' | 'manual';
  createdAt: string;
  endpoints: number;
  alerts: number;
  analyst: string;
};

const DATA: Incident[] = [
  { id: 'INC-2942', title: 'Possible Ransomware Activity on FIN-PC-07', severity: 'critical', status: 'investigating', type: 'auto', createdAt: '2024-02-09T10:00:00Z', endpoints: 3, alerts: 8, analyst: 'A. Sterling' },
  { id: 'INC-2938', title: 'Suspicious Credential Dumping - LSASS Access', severity: 'high', status: 'new', type: 'auto', createdAt: '2024-02-09T09:45:00Z', endpoints: 1, alerts: 3, analyst: 'Unassigned' },
  { id: 'INC-2935', title: 'Unauthorized Registry Modification - Run Keys', severity: 'medium', status: 'contained', type: 'manual', createdAt: '2024-02-09T09:15:00Z', endpoints: 12, alerts: 15, analyst: 'R. Vance' },
  { id: 'INC-2930', title: 'Anomalous Data Exfiltration to Unknown IP', severity: 'critical', status: 'investigating', type: 'auto', createdAt: '2024-02-09T08:30:00Z', endpoints: 2, alerts: 24, analyst: 'A. Sterling' },
  { id: 'INC-2921', title: 'Brute Force Attempt - RDP', severity: 'low', status: 'resolved', type: 'auto', createdAt: '2024-02-08T14:20:00Z', endpoints: 1, alerts: 50, analyst: 'M. Chen' },
  { id: 'INC-2918', title: 'Malicious PowerShell Script Execution', severity: 'high', status: 'investigating', type: 'auto', createdAt: '2024-02-08T11:00:00Z', endpoints: 4, alerts: 6, analyst: 'A. Sterling' },
];

const StatCard = ({ title, value, color, icon: Icon }: any) => (
  <div className="bg-[#0b0c0f] border border-white/5 rounded-xl p-4 flex-1 min-w-[140px] relative overflow-hidden group">
    <div className={`absolute top-0 left-0 w-1 h-full`} style={{ backgroundColor: color }} />
    <div className="flex justify-between items-start">
      <div>
        <p className="text-[#a6acb8] text-[10px] sm:text-xs font-bold tracking-wider uppercase mb-1">{title}</p>
        <h3 className="text-2xl sm:text-3xl font-bold text-[#f4f6fb]">{value}</h3>
      </div>
      <div className={`p-2 rounded-lg bg-opacity-10`} style={{ backgroundColor: `${color}10` }}>
        <Icon size={20} style={{ color: color }} />
      </div>
    </div>
  </div>
);

const FilterCheckbox = ({ label, color, checked, onChange }: any) => (
  <div 
    onClick={onChange}
    className="flex items-center gap-3 py-1.5 cursor-pointer group select-none"
  >
    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${checked ? 'border-transparent' : 'border-[#374151]'}`}
      style={{ backgroundColor: checked ? color : 'transparent' }}>
      {checked && <CheckCircle2 size={10} className="text-black" />}
    </div>
    <span className={`text-sm ${checked ? 'text-white' : 'text-[#9ca3af] group-hover:text-white'}`}>{label}</span>
  </div>
);

const IncidentRow = ({ incident }: { incident: Incident }) => {
  const getSeverityStyle = (sev: string) => {
    switch (sev) {
      case 'critical': return { bg: '#ff3b30', label: 'CRITICAL' };
      case 'high': return { bg: '#ff9500', label: 'HIGH' };
      case 'medium': return { bg: '#a6acb8', label: 'MEDIUM' };
      default: return { bg: '#00d4c3', label: 'LOW' };
    }
  };

  const sevStyle = getSeverityStyle(incident.severity);

  return (
    <div className="bg-[#0b0c0f] border border-white/5 rounded-lg p-4 mb-3 hover:border-white/10 transition-all cursor-pointer group flex flex-col sm:flex-row gap-4 sm:items-center">
      <div className="flex-shrink-0 flex flex-row sm:flex-col gap-3 sm:gap-1 sm:w-24">
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded text-black text-center w-fit sm:w-full"
          style={{ backgroundColor: sevStyle.bg }}>
          {sevStyle.label}
        </span>
        <span className="text-xs text-[#52525b] font-mono">{incident.id}</span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="text-[#f4f6fb] font-medium text-sm truncate">{incident.title}</h3>
        </div>
        <div className="flex items-center gap-2 text-[10px] sm:text-xs text-[#a6acb8] mb-2 sm:mb-0">
          <span className="bg-[#1c1e24] px-1.5 py-0.5 rounded text-[#a6acb8] border border-white/5 uppercase text-[9px] tracking-wide">
            {incident.type === 'manual' ? 'MANUAL' : 'AUTO-GEN'}
          </span>
          <span className="text-[#52525b]">#RansomShield-Core</span>
        </div>
      </div>

      <div className="flex items-center gap-6 sm:px-4 sm:border-l sm:border-r border-white/5 h-8">
        <div className="flex items-center gap-2">
          <Monitor size={14} className="text-[#52525b]" />
          <span className="text-xs text-[#a6acb8]">{incident.endpoints.toString().padStart(2, '0')} Endpoints</span>
        </div>
         <div className="flex items-center gap-1">
          <span className="text-xs text-[#f4f6fb]">{incident.alerts} Alerts</span>
          <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-6 sm:min-w-[200px]">
        <div className="flex flex-col items-start sm:items-end">
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-2 h-2 rounded-full ${incident.status === 'investigating' ? 'bg-blue-500 animate-pulse' : 'bg-gray-500'}`} />
            <span className={`text-xs font-medium ${incident.status === 'investigating' ? 'text-blue-400' : 'text-[#a6acb8]'}`}>
              {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-[8px] text-white">
              {incident.analyst.charAt(0)}
            </div>
            <span className="text-xs text-[#a6acb8]">{incident.analyst}</span>
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-2">
            <span className="text-[10px] text-[#52525b]">2m ago</span>
            <button className="text-[#52525b] hover:text-white transition-colors">
                <ExternalLink size={14} />
            </button>
        </div>
      </div>
    </div>
  );
};

export default function Incidents() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<{
    severity: string[];
    status: string[];
    type: string | null;
  }>({
    severity: ['critical', 'high'],
    status: ['investigating'],
    type: null
  });

  const toggleFilter = (category: 'severity' | 'status', value: string) => {
    setFilters(prev => {
      const current = prev[category];
      const exists = current.includes(value);
      return {
        ...prev,
        [category]: exists 
          ? current.filter(item => item !== value) 
          : [...current, value]
      };
    });
  };

  const filteredData = useMemo(() => {
    return DATA.filter(incident => {
      const matchesSearch = incident.title.toLowerCase().includes(search.toLowerCase()) || 
                            incident.id.toLowerCase().includes(search.toLowerCase());
      
      const matchesSeverity = filters.severity.length === 0 || filters.severity.includes(incident.severity);
      const matchesStatus = filters.status.length === 0 || filters.status.includes(incident.status);
      const matchesType = filters.type === null || filters.type === incident.type;

      return matchesSearch && matchesSeverity && matchesStatus && matchesType;
    });
  }, [search, filters]);

  const stats = [
    { title: 'Active Incidents', value: filteredData.length, color: '#00d4c3', icon: Activity },
    { title: 'Critical', value: filteredData.filter(i => i.severity === 'critical').length, color: '#ff3b30', icon: AlertOctagon },
    { title: 'High', value: filteredData.filter(i => i.severity === 'high').length, color: '#ff9500', icon: AlertTriangle },
    { title: 'Under Investigation', value: filteredData.filter(i => i.status === 'investigating').length, color: '#3b82f6', icon: SearchIcon },
    { title: 'Contained', value: filteredData.filter(i => i.status === 'contained').length, color: '#10b981', icon: CheckCircle2 },
  ];

  const clearAllFilters = () => {
    setFilters({ severity: [], status: [], type: null });
    setSearch('');
  };

  return (
    <div className="bg-black min-h-screen text-[#f4f6fb] font-sans p-4 sm:p-6 overflow-hidden flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-lg font-medium text-[#f4f6fb]">SOC Dashboard <span className="text-[#52525b]">/</span> Incidents</h1>
        <div className="flex items-center gap-4">
           <div className="relative flex-1 sm:flex-none">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#52525b]" size={14} />
                <input 
                    type="text" 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search incidents, endpoints..." 
                    className="bg-[#0b0c0f] border border-white/10 rounded-lg pl-9 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-[#00d4c3] w-full sm:w-64 transition-colors placeholder:text-[#52525b]"
                />
           </div>
           <div className="flex items-center gap-3 text-[#a6acb8]">
                <Bell size={18} />
                <div className="w-6 h-6 rounded-full bg-red-500 border-2 border-black"></div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="flex flex-1 gap-6 overflow-hidden">
        <div className="w-64 flex-shrink-0 hidden md:block overflow-y-auto pr-2 custom-scrollbar">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Filter size={14} />
                    FILTERS
                </div>
                <button onClick={clearAllFilters} className="text-[10px] text-[#00d4c3] hover:underline">Clear All</button>
            </div>

            <div className="space-y-6">
                <div>
                    <h4 className="text-[10px] font-bold text-[#52525b] uppercase tracking-wider mb-2">Severity</h4>
                    <FilterCheckbox label="Critical" color="#ff3b30" checked={filters.severity.includes('critical')} onChange={() => toggleFilter('severity', 'critical')} />
                    <FilterCheckbox label="High" color="#ff9500" checked={filters.severity.includes('high')} onChange={() => toggleFilter('severity', 'high')} />
                    <FilterCheckbox label="Medium" color="#a6acb8" checked={filters.severity.includes('medium')} onChange={() => toggleFilter('severity', 'medium')} />
                </div>

                <div>
                    <h4 className="text-[10px] font-bold text-[#52525b] uppercase tracking-wider mb-2">Status</h4>
                    <FilterCheckbox label="New" color="#3b82f6" checked={filters.status.includes('new')} onChange={() => toggleFilter('status', 'new')} />
                    <FilterCheckbox label="Investigating" color="#3b82f6" checked={filters.status.includes('investigating')} onChange={() => toggleFilter('status', 'investigating')} />
                    <FilterCheckbox label="Contained" color="#10b981" checked={filters.status.includes('contained')} onChange={() => toggleFilter('status', 'contained')} />
                    <FilterCheckbox label="Resolved" color="#00d4c3" checked={filters.status.includes('resolved')} onChange={() => toggleFilter('status', 'resolved')} />
                </div>

                 <div>
                    <h4 className="text-[10px] font-bold text-[#52525b] uppercase tracking-wider mb-2">Incident Type</h4>
                    <div className="flex bg-[#0b0c0f] border border-white/10 rounded p-1">
                        <button 
                          onClick={() => setFilters(prev => ({ ...prev, type: prev.type === 'auto' ? null : 'auto' }))}
                          className={`flex-1 text-[10px] font-bold py-1 rounded text-center transition-all ${filters.type === 'auto' ? 'bg-[#00d4c3]/10 text-[#00d4c3]' : 'text-[#52525b] hover:text-white'}`}
                        >
                          AUTO
                        </button>
                        <button 
                           onClick={() => setFilters(prev => ({ ...prev, type: prev.type === 'manual' ? null : 'manual' }))}
                           className={`flex-1 text-[10px] font-bold py-1 rounded text-center transition-all ${filters.type === 'manual' ? 'bg-[#00d4c3]/10 text-[#00d4c3]' : 'text-[#52525b] hover:text-white'}`}
                        >
                          MANUAL
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0">
            {(filters.severity.length > 0 || filters.status.length > 0) && (
              <div className="flex items-center gap-3 mb-4 text-xs flex-wrap">
                  <span className="text-[#52525b] font-medium">ACTIVE FILTERS:</span>
                  <div className="flex gap-2 flex-wrap">
                      {filters.severity.map(sev => (
                        <span key={sev} className="px-2 py-1 rounded bg-[#ff3b30]/10 border border-[#ff3b30]/20 text-[#ff3b30] flex items-center gap-1 capitalize">
                            Severity: {sev} <X size={10} className="cursor-pointer hover:text-white" onClick={() => toggleFilter('severity', sev)} />
                        </span>
                      ))}
                      {filters.status.map(stat => (
                        <span key={stat} className="px-2 py-1 rounded bg-[#00d4c3]/10 border border-[#00d4c3]/20 text-[#00d4c3] flex items-center gap-1 capitalize">
                            Status: {stat} <X size={10} className="cursor-pointer hover:text-white" onClick={() => toggleFilter('status', stat)} />
                        </span>
                      ))}
                  </div>
                  <div className="ml-auto flex gap-2">
                      <button className="p-2 hover:bg-white/5 rounded text-[#52525b]"><List size={14} /></button>
                      <button onClick={clearAllFilters} className="text-[10px] text-[#52525b] hover:text-white border border-white/10 px-3 py-1.5 rounded uppercase font-bold">Clear All</button>
                  </div>
              </div>
            )}

            <div className="overflow-y-auto pr-2 pb-10 flex-1">
                {filteredData.length > 0 ? (
                    filteredData.map((incident) => (
                        <IncidentRow key={incident.id} incident={incident} />
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-[#52525b]">
                      <Search size={48} className="mb-4 opacity-20" />
                      <p>No incidents match your filters</p>
                      <button onClick={clearAllFilters} className="mt-2 text-[#00d4c3] text-sm hover:underline">Clear filters</button>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
}