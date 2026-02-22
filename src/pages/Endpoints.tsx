import { useState, useEffect } from 'react';
import {
  Search,
  Monitor,
  MoreHorizontal,
  Shield,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  RefreshCw,
  CheckSquare,
  Square,
  Activity,
  Globe,
  Clock,
  ShieldCheck,
  Cpu
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type EndpointStatus = 'online' | 'offline' | 'warning';
export type OS = 'windows' | 'macos' | 'linux';

export interface Endpoint {
  id: string;
  hostname: string;
  ip: string;
  os: OS;
  status: EndpointStatus;
  riskScore: number;
  lastSeen: string;
  agentVersion: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

const MOCK_ENDPOINTS: Endpoint[] = Array.from({ length: 100 }).map((_, i) => ({
  id: `EP-${1000 + i}`,
  hostname: `WORKSTATION-${i.toString().padStart(3, '0')}`,
  ip: `192.168.1.${10 + i}`,
  os: ['windows', 'macos', 'linux'][Math.floor(Math.random() * 3)] as OS,
  status: ['online', 'offline', 'warning'][Math.floor(Math.random() * 3)] as EndpointStatus,
  riskScore: Math.floor(Math.random() * 100),
  lastSeen: new Date(Date.now() - Math.floor(Math.random() * 86400000)).toISOString(),
  agentVersion: `v2.4.${Math.floor(Math.random() * 9)}`
}));

const fetchEndpoints = async (
  page: number,
  limit: number,
  search: string,
  status: string,
  os: string,
  sortKey: keyof Endpoint,
  sortDir: 'asc' | 'desc'
): Promise<PaginatedResponse<Endpoint>> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = MOCK_ENDPOINTS.filter(e => {
        const matchesSearch = e.hostname.toLowerCase().includes(search.toLowerCase()) || 
                              e.ip.includes(search);
        const matchesStatus = status === 'all' || e.status === status;
        const matchesOS = os === 'all' || e.os === os;
        return matchesSearch && matchesStatus && matchesOS;
      });

      filtered.sort((a, b) => {
        const valA = a[sortKey];
        const valB = b[sortKey];
        if (valA < valB) return sortDir === 'asc' ? -1 : 1;
        if (valA > valB) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });

      const start = (page - 1) * limit;
      resolve({
        data: filtered.slice(start, start + limit),
        total: filtered.length,
        page,
        limit
      });
    }, 500);
  });
};

function RiskGauge({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 18; 
  const offset = circumference - (score / 100) * circumference;

  const getColor = () => {
    if (score >= 80) return '#ff3b30';
    if (score >= 50) return '#ff9500'; 
    if (score >= 30) return '#ffcc00'; 
    return '#00d4c3';
  };

  return (
    <div className="relative w-10 h-10 flex-shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
        <circle
          cx="22" cy="22" r="18" fill="none" stroke={getColor()} strokeWidth="3"
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[10px] font-bold text-white">{score}</span>
      </div>
    </div>
  );
}

export default function Endpoints() {
  const [data, setData] = useState<Endpoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [osFilter, setOsFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Endpoint; dir: 'asc' | 'desc' }>({ key: 'lastSeen', dir: 'desc' });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedEndpoint, setSelectedEndpoint] = useState<Endpoint | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 300);
    return () => clearTimeout(timer);
  }, [page, search, statusFilter, osFilter, sortConfig]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchEndpoints(page, limit, search, statusFilter, osFilter, sortConfig.key, sortConfig.dir);
      setData(res.data);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key: keyof Endpoint) => {
    setSortConfig(current => ({
      key,
      dir: current.key === key && current.dir === 'desc' ? 'asc' : 'desc'
    }));
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === data.length && data.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(data.map(d => d.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      online: { bg: 'bg-[#00d4c3]/10', text: 'text-[#00d4c3]', dot: 'bg-[#00d4c3]' },
      offline: { bg: 'bg-[#ff3b30]/10', text: 'text-[#ff3b30]', dot: 'bg-[#ff3b30]' },
      warning: { bg: 'bg-[#ff9500]/10', text: 'text-[#ff9500]', dot: 'bg-[#ff9500]' },
    };
    const s = styles[status as EndpointStatus];
    return (
      <span className={cn("inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border border-transparent", s.bg, s.text)}>
        <span className={cn("w-1.5 h-1.5 rounded-full", s.dot, status !== 'offline' && "animate-pulse")} />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (selectedEndpoint) {
    return (
      <div className="h-full flex flex-col space-y-6 font-sans text-[#f4f6fb] animate-in slide-in-from-right-4 fade-in duration-300">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => setSelectedEndpoint(null)}
            className="flex items-center gap-2 text-sm text-[#a6acb8] hover:text-white transition-colors group"
          >
            <div className="p-1 rounded bg-white/5 group-hover:bg-white/10 transition-colors">
              <ChevronLeft size={16} />
            </div>
            Back to Endpoints
          </button>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs font-medium hover:bg-white/10 transition-colors">
              Isolate Device
            </button>
            <button className="px-3 py-1.5 bg-[#ff3b30]/10 border border-[#ff3b30]/20 text-[#ff3b30] rounded-lg text-xs font-medium hover:bg-[#ff3b30]/20 transition-colors">
              Terminate Process
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-[#0b0c0f] border border-white/5 rounded-xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-5">
              <Monitor size={120} />
            </div>
            <div className="flex items-start gap-6 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-[#00d4c3]/10 flex items-center justify-center text-[#00d4c3] flex-shrink-0">
                <Monitor size={32} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold">{selectedEndpoint.hostname}</h1>
                  {getStatusBadge(selectedEndpoint.status)}
                </div>
                <div className="flex items-center gap-4 text-sm text-[#a6acb8]">
                  <span className="font-mono">{selectedEndpoint.ip}</span>
                  <span className="w-1 h-1 bg-white/20 rounded-full" />
                  <span className="font-mono">{selectedEndpoint.id}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                 <div className="text-right">
                    <div className="text-sm text-[#a6acb8]">Risk Score</div>
                    <div className={cn("text-2xl font-bold", selectedEndpoint.riskScore > 80 ? "text-[#ff3b30]" : selectedEndpoint.riskScore > 50 ? "text-[#ff9500]" : "text-[#00d4c3]")}>
                      {selectedEndpoint.riskScore}/100
                    </div>
                 </div>
              </div>
            </div>
            
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/5">
              <div>
                <div className="flex items-center gap-2 text-[#52525b] mb-1">
                  <Globe size={14} />
                  <span className="text-[10px] uppercase tracking-wider font-bold">OS Platform</span>
                </div>
                <div className="capitalize">{selectedEndpoint.os}</div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-[#52525b] mb-1">
                  <ShieldCheck size={14} />
                  <span className="text-[10px] uppercase tracking-wider font-bold">Agent Version</span>
                </div>
                <div>{selectedEndpoint.agentVersion}</div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-[#52525b] mb-1">
                  <Clock size={14} />
                  <span className="text-[10px] uppercase tracking-wider font-bold">Last Seen</span>
                </div>
                <div className="text-sm">{new Date(selectedEndpoint.lastSeen).toLocaleTimeString()}</div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-[#52525b] mb-1">
                  <Activity size={14} />
                  <span className="text-[10px] uppercase tracking-wider font-bold">Uptime</span>
                </div>
                <div>14d 2h 12m</div>
              </div>
            </div>
          </div>

          <div className="bg-[#0b0c0f] border border-white/5 rounded-xl p-6">
            <h3 className="text-sm font-medium text-[#a6acb8] mb-4">System Performance</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="flex items-center gap-1.5"><Cpu size={12} /> CPU Usage</span>
                  <span className="text-[#00d4c3]">24%</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-[#00d4c3] w-[24%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="flex items-center gap-1.5"><Activity size={12} /> Memory</span>
                  <span className="text-[#ffcc00]">62%</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-[#ffcc00] w-[62%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="flex items-center gap-1.5"><Shield size={12} /> Disk Encrypted</span>
                  <span className="text-[#00d4c3]">Yes</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-[#00d4c3] w-full" />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-white/5">
              <h3 className="text-sm font-medium text-[#a6acb8] mb-3">Recent Events</h3>
              <div className="space-y-3">
                {[1, 2, 3].map((_, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#52525b] mt-1.5 flex-shrink-0" />
                    <div>
                      <div className="text-[#f4f6fb]">Policy update applied successfully</div>
                      <div className="text-xs text-[#52525b]">Today, {10 + i}:00 AM</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col space-y-4 font-sans text-[#f4f6fb]">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Endpoints</h1>
          <p className="text-sm text-[#a6acb8]">
            Managing {total} devices across your network
          </p>
        </div>
        <div className="flex items-center gap-2">
           <button onClick={() => loadData()} className="p-2 text-[#a6acb8] hover:text-white hover:bg-white/5 rounded-lg transition-colors">
            <RefreshCw size={18} className={cn(loading && "animate-spin")} />
           </button>
          <button className="flex items-center gap-2 px-3 py-2 bg-[#111318] border border-white/10 rounded-lg text-sm text-[#a6acb8] hover:text-white hover:bg-white/5 transition-colors">
            <Download size={16} />
            Export
          </button>
          <button className="px-4 py-2 bg-[#00d4c3] text-black font-semibold rounded-lg text-sm hover:bg-[#00d4c3]/90 transition-colors shadow-[0_0_15px_-3px_#00d4c350]">
            Deploy Agent
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 bg-[#0b0c0f] border border-white/5 p-3 rounded-xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52525b]" />
          <input
            type="text"
            placeholder="Search hostname, IP, or agent version..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full bg-[#111318] border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder:text-[#52525b] focus:outline-none focus:border-[#00d4c3]/50 transition-colors"
          />
        </div>
        <select 
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-[#111318] border border-white/10 rounded-lg px-3 py-2 text-sm text-[#a6acb8] focus:border-[#00d4c3]/50 outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="online">Online</option>
          <option value="warning">Warning</option>
          <option value="offline">Offline</option>
        </select>
        <select 
          value={osFilter}
          onChange={(e) => { setOsFilter(e.target.value); setPage(1); }}
          className="bg-[#111318] border border-white/10 rounded-lg px-3 py-2 text-sm text-[#a6acb8] focus:border-[#00d4c3]/50 outline-none"
        >
          <option value="all">All OS</option>
          <option value="windows">Windows</option>
          <option value="macos">macOS</option>
          <option value="linux">Linux</option>
        </select>
      </div>

      <div className="flex-1 bg-[#0b0c0f] border border-white/5 rounded-xl flex flex-col overflow-hidden relative shadow-inner">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-white/[0.02] text-[#a6acb8] text-xs uppercase tracking-wider border-b border-white/5">
                <th className="px-6 py-3 w-10">
                  <button onClick={toggleSelectAll} className="flex items-center text-[#a6acb8] hover:text-white">
                    {selectedIds.size === data.length && data.length > 0 ? <CheckSquare size={16} /> : <Square size={16} />}
                  </button>
                </th>
                <th className="px-6 py-3 font-medium cursor-pointer hover:text-white group" onClick={() => handleSort('hostname')}>
                  <div className="flex items-center gap-1">Hostname <ArrowUpDown size={12} className="opacity-0 group-hover:opacity-100" /></div>
                </th>
                <th className="px-6 py-3 font-medium">IP Address</th>
                <th className="px-6 py-3 font-medium cursor-pointer hover:text-white group" onClick={() => handleSort('os')}>
                  <div className="flex items-center gap-1">OS <ArrowUpDown size={12} className="opacity-0 group-hover:opacity-100" /></div>
                </th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium cursor-pointer hover:text-white group" onClick={() => handleSort('riskScore')}>
                   <div className="flex items-center gap-1">Risk <ArrowUpDown size={12} className="opacity-0 group-hover:opacity-100" /></div>
                </th>
                <th className="px-6 py-3 font-medium cursor-pointer hover:text-white group" onClick={() => handleSort('lastSeen')}>
                   <div className="flex items-center gap-1">Last Seen <ArrowUpDown size={12} className="opacity-0 group-hover:opacity-100" /></div>
                </th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="w-4 h-4 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4"><div className="w-32 h-4 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4"><div className="w-24 h-4 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4"><div className="w-16 h-4 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4"><div className="w-20 h-5 bg-white/5 rounded-full" /></td>
                    <td className="px-6 py-4"><div className="w-10 h-10 bg-white/5 rounded-full" /></td>
                    <td className="px-6 py-4"><div className="w-32 h-4 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4"></td>
                  </tr>
                ))
              ) : (
                data.map((ep) => (
                  <tr 
                    key={ep.id} 
                    onClick={() => setSelectedEndpoint(ep)}
                    className={cn(
                      "group hover:bg-white/[0.02] transition-colors cursor-pointer active:bg-white/[0.04]", 
                      selectedIds.has(ep.id) && "bg-white/[0.04]"
                    )}
                  >
                    <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => toggleSelect(ep.id)} className={cn("flex items-center", selectedIds.has(ep.id) ? "text-[#00d4c3]" : "text-[#52525b] hover:text-white")}>
                        {selectedIds.has(ep.id) ? <CheckSquare size={16} /> : <Square size={16} />}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#00d4c3]/10 flex items-center justify-center text-[#00d4c3]">
                          <Monitor size={16} />
                        </div>
                        <div>
                          <div className="font-medium text-[#f4f6fb]">{ep.hostname}</div>
                          <div className="text-[10px] text-[#52525b]">{ep.agentVersion}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-[#a6acb8]">{ep.ip}</td>
                    <td className="px-6 py-4 capitalize text-[#f4f6fb]">{ep.os}</td>
                    <td className="px-6 py-4">{getStatusBadge(ep.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <RiskGauge score={ep.riskScore} />
                        <div>
                           <div className={cn("text-xs font-bold", ep.riskScore > 80 ? "text-[#ff3b30]" : ep.riskScore > 50 ? "text-[#ff9500]" : "text-[#00d4c3]")}>
                             {ep.riskScore > 80 ? 'CRITICAL' : ep.riskScore > 50 ? 'HIGH' : 'LOW'}
                           </div>
                           <div className="text-[10px] text-[#52525b]">Risk Score</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#a6acb8] text-xs">
                       {new Date(ep.lastSeen).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                       <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-2 hover:bg-white/10 rounded-lg text-[#a6acb8] hover:text-white" title="Security Scan">
                             <Shield size={16} />
                          </button>
                          <button className="p-2 hover:bg-white/10 rounded-lg text-[#a6acb8] hover:text-white">
                             <MoreHorizontal size={16} />
                          </button>
                       </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-white/5 p-4 flex items-center justify-between text-xs text-[#a6acb8]">
           <span>
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} results
              {selectedIds.size > 0 && <span className="ml-2 text-[#00d4c3] font-medium">({selectedIds.size} selected)</span>}
           </span>
           <div className="flex items-center gap-2">
             <button 
               disabled={page === 1} 
               onClick={() => setPage(p => p - 1)}
               className="p-1.5 rounded hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed text-white"
             >
               <ChevronLeft size={16} />
             </button>
             <span className="text-white font-mono">Page {page}</span>
             <button 
               disabled={page * limit >= total} 
               onClick={() => setPage(p => p + 1)}
               className="p-1.5 rounded hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed text-white"
             >
               <ChevronRight size={16} />
             </button>
           </div>
        </div>
      </div>
    </div>
  );
}