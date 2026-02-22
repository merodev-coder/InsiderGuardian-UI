import { useState, useEffect, useMemo } from 'react';
import {
  Plus, Search, Zap, Layout, Clock, AlertCircle,
  Edit2, Filter, Shield, Key, Database, Globe, 
  ArrowLeft, Check, ChevronDown, Play, type LucideIcon
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type PlaybookType = 'AUTOMATIC' | 'MANUAL' | 'HYBRID';
export type RiskLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type PlaybookStatus = 'ACTIVE' | 'DISABLED';
export type PlaybookCategory = 'INCIDENT RESPONSE' | 'MALWARE RESPONSE' | 'RANSOMWARE RESPONSE' | 'PHISHING RESPONSE';

export interface Playbook {
  id: string;
  name: string;
  description: string;
  type: PlaybookType;
  triggerType: string;
  riskLevel: RiskLevel;
  lastExecuted: string;
  actionsCount: number;
  status: PlaybookStatus;
  category: PlaybookCategory;
  icon: 'shield' | 'key' | 'database' | 'globe';
}

export interface KPIStats {
  totalPlaybooks: number;
  activeAutomations: number;
  manualPlaybooks: number;
  autoTriggered: number;
  executionsToday: number;
  failedExecutions: number;
}

const MOCK_STATS: KPIStats = {
  totalPlaybooks: 128,
  activeAutomations: 94,
  manualPlaybooks: 34,
  autoTriggered: 4821,
  executionsToday: 1244,
  failedExecutions: 12
};

const MOCK_PLAYBOOKS: Playbook[] = [
  { id: 'pb1', name: 'Quarantine Compromised Endpoint', description: 'Isolates host on high-severity detection via EDR integration.', type: 'AUTOMATIC', triggerType: 'High Alert', riskLevel: 'CRITICAL', lastExecuted: '2023-10-24T14:22:10Z', actionsCount: 8, status: 'ACTIVE', category: 'INCIDENT RESPONSE', icon: 'shield' },
  { id: 'pb2', name: 'Reset User Credentials', description: 'Forces password reset across AD/SAML for flagged users.', type: 'MANUAL', triggerType: 'On Demand', riskLevel: 'HIGH', lastExecuted: '2023-10-23T09:15:45Z', actionsCount: 4, status: 'ACTIVE', category: 'INCIDENT RESPONSE', icon: 'key' },
  { id: 'pb3', name: 'Collect Forensic Artifacts', description: 'Dumps memory and triage logs from endpoint for analysis.', type: 'HYBRID', triggerType: 'API Request', riskLevel: 'MEDIUM', lastExecuted: '2023-10-24T12:01:33Z', actionsCount: 12, status: 'DISABLED', category: 'INCIDENT RESPONSE', icon: 'database' },
  { id: 'pb4', name: 'External IP Enrichment', description: 'Look up reputation in VirusTotal and other threat intel feeds.', type: 'AUTOMATIC', triggerType: 'Log Event', riskLevel: 'LOW', lastExecuted: '2023-10-24T16:05:01Z', actionsCount: 3, status: 'ACTIVE', category: 'INCIDENT RESPONSE', icon: 'globe' },
  { id: 'pb5', name: 'Ransomware Rollback', description: 'Restores volume shadow copies from backup snapshot.', type: 'AUTOMATIC', triggerType: 'File Event', riskLevel: 'CRITICAL', lastExecuted: '2023-10-24T10:00:00Z', actionsCount: 5, status: 'ACTIVE', category: 'RANSOMWARE RESPONSE', icon: 'database' },
  { id: 'pb6', name: 'Phishing Email Purge', description: 'Removes reported email from all employee inboxes.', type: 'AUTOMATIC', triggerType: 'User Report', riskLevel: 'HIGH', lastExecuted: '2023-10-24T11:20:00Z', actionsCount: 2, status: 'ACTIVE', category: 'PHISHING RESPONSE', icon: 'globe' }
];

// Helper to get icon component from string
const getPlaybookIcon = (iconName: Playbook['icon']): LucideIcon => {
  switch (iconName) {
    case 'shield': return Shield;
    case 'key': return Key;
    case 'database': return Database;
    case 'globe': return Globe;
    default: return Shield;
  }
};

const StatCard = ({ icon: Icon, label, value, color }: { icon: LucideIcon, label: string, value: string | number, color: string }) => (
  <div className="bg-[#0b0c0f] border border-white/10 p-4 rounded-xl flex items-center justify-between hover:bg-white/[0.02] transition-all group relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    <div className="relative">
      <p className="text-[10px] font-bold text-[#52525b] uppercase tracking-wider mb-1">{label}</p>
      <h3 className="text-2xl font-bold text-[#f4f6fb] group-hover:scale-105 transition-transform origin-left">{value}</h3>
    </div>
    <div 
      className="w-12 h-12 rounded-lg flex items-center justify-center relative"
      style={{ backgroundColor: `${color}15`, color: color }}
    >
      <Icon size={24} />
    </div>
  </div>
);

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    ACTIVE: "bg-[#00d4c3]/10 text-[#00d4c3] border-[#00d4c3]/20",
    DISABLED: "bg-[#52525b]/10 text-[#52525b] border-[#52525b]/20",
    CRITICAL: "bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/20",
    HIGH: "bg-[#f97316]/10 text-[#f97316] border-[#f97316]/20",
    MEDIUM: "bg-[#64748b]/10 text-[#94a3b8] border-[#64748b]/20",
    LOW: "bg-[#3b82f6]/10 text-[#3b82f6] border-[#3b82f6]/20",
    AUTOMATIC: "bg-[#00d4c3]/10 text-[#00d4c3] border-[#00d4c3]/20",
    MANUAL: "bg-[#3b82f6]/10 text-[#3b82f6] border-[#3b82f6]/20",
    HYBRID: "bg-[#a855f7]/10 text-[#a855f7] border-[#a855f7]/20",
  };

  const defaultStyle = "bg-[#111318] text-[#a6acb8] border-white/10";

  return (
    <span className={cn("px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide border", styles[status] || defaultStyle)}>
      {status}
    </span>
  );
};

export default function AutomationDashboard() {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'DASHBOARD' | 'CREATE'>('DASHBOARD');
  const [activeTab, setActiveTab] = useState<PlaybookCategory>('INCIDENT RESPONSE');
  const [searchQuery, setSearchQuery] = useState('');
  
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filteredPlaybooks = useMemo(() => {
    return MOCK_PLAYBOOKS.filter(pb => {
      const matchesTab = pb.category === activeTab;
      const matchesSearch = pb.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            pb.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [activeTab, searchQuery]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#050505] text-[#00d4c3]">
        <div className="flex flex-col items-center gap-4">
          <Zap className="h-12 w-12 animate-pulse" />
          <p className="font-mono text-sm animate-pulse">INITIALIZING SECURITY PROTOCOLS...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#f4f6fb] font-sans selection:bg-[#00d4c3]/30">
      
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-[#00d4c3]/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#3b82f6]/5 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto p-6 space-y-8">
        
        {view === 'DASHBOARD' ? (
          <>
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h1 className="text-3xl font-bold text-[#f4f6fb] tracking-tight">Security Automation</h1>
                <p className="text-[#a6acb8] mt-1">Manage automated response protocols and playbooks.</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setView('CREATE')}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#00d4c3] hover:bg-[#00d4c3]/90 text-black font-bold rounded-lg transition-all shadow-[0_0_20px_-5px_#00d4c350] active:scale-95"
                >
                  <Plus size={18} strokeWidth={2.5} />
                  <span>New Playbook</span>
                </button>
              </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <StatCard icon={Database} label="Total Playbooks" value={MOCK_STATS.totalPlaybooks} color="#00d4c3" />
              <StatCard icon={Zap} label="Active" value={MOCK_STATS.activeAutomations} color="#10b981" />
              <StatCard icon={Layout} label="Manual" value={MOCK_STATS.manualPlaybooks} color="#3b82f6" />
              <StatCard icon={Clock} label="Auto Triggered" value={MOCK_STATS.autoTriggered.toLocaleString()} color="#a855f7" />
              <StatCard icon={Check} label="Executions (24h)" value={MOCK_STATS.executionsToday.toLocaleString()} color="#00d4c3" />
              <StatCard icon={AlertCircle} label="Failures" value={MOCK_STATS.failedExecutions} color="#ef4444" />
            </div>

            <div className="bg-[#0b0c0f] border border-white/10 rounded-2xl overflow-hidden shadow-xl flex flex-col min-h-[600px]">
              
              <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 hide-scrollbar">
                  {['INCIDENT RESPONSE', 'MALWARE RESPONSE', 'RANSOMWARE RESPONSE', 'PHISHING RESPONSE'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab as PlaybookCategory)}
                      className={cn(
                        "px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg whitespace-nowrap transition-colors",
                        activeTab === tab 
                          ? "bg-[#111318] text-[#00d4c3] border border-[#00d4c3]/20 shadow-[0_0_10px_-5px_#00d4c350]" 
                          : "text-[#52525b] hover:text-white hover:bg-white/5"
                      )}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52525b]" />
                  <input 
                    type="text" 
                    placeholder="Search playbooks..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#111318] border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-[#00d4c3]/50 focus:ring-1 focus:ring-[#00d4c3]/50 text-[#f4f6fb] placeholder:text-[#52525b] transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 px-6 py-3 bg-[#111318] border-b border-white/10 text-[10px] font-bold text-[#52525b] uppercase tracking-wider">
                <div className="col-span-5 md:col-span-4">Playbook Details</div>
                <div className="col-span-2 hidden md:block">Configuration</div>
                <div className="col-span-2 hidden md:block">Executions</div>
                <div className="col-span-3 md:col-span-2">Last Run</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>

              <div className="divide-y divide-white/5">
                {filteredPlaybooks.length > 0 ? (
                  filteredPlaybooks.map((pb) => {
                    const PlaybookIcon = getPlaybookIcon(pb.icon);
                    return (
                      <div key={pb.id} className="grid grid-cols-12 px-6 py-4 items-center hover:bg-white/[0.02] transition-colors group">
                        
                        <div className="col-span-5 md:col-span-4 flex items-start gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border border-white/5",
                            pb.status === 'ACTIVE' ? "bg-[#1c1e24] text-[#00d4c3]" : "bg-[#1c1e24] text-[#52525b]"
                          )}>
                            <PlaybookIcon size={18} />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-[#f4f6fb] truncate group-hover:text-[#00d4c3] transition-colors">{pb.name}</h4>
                            <p className="text-[11px] text-[#a6acb8] truncate mt-0.5">{pb.description}</p>
                          </div>
                        </div>

                        <div className="col-span-2 hidden md:flex flex-col gap-2">
                          <div className="flex gap-2">
                            <StatusBadge status={pb.type} />
                          </div>
                          <span className="text-[10px] text-[#52525b] font-bold uppercase tracking-wider flex items-center gap-1">
                            <Zap size={10} /> {pb.triggerType}
                          </span>
                        </div>

                        <div className="col-span-2 hidden md:flex flex-col gap-2">
                          <div className="flex">
                              <StatusBadge status={pb.riskLevel} />
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-[#52525b] font-bold uppercase tracking-wider">
                            <Filter size={10} />
                            {pb.actionsCount} Steps
                          </div>
                        </div>

                        <div className="col-span-3 md:col-span-2">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-[#f4f6fb]">
                              {new Date(pb.lastExecuted).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                            <span className="text-[10px] text-[#52525b] font-mono">
                              {new Date(pb.lastExecuted).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>

                        <div className="col-span-2 flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button aria-label="Run Playbook" className="p-2 text-[#52525b] hover:text-[#f4f6fb] hover:bg-white/10 rounded-lg transition-colors">
                            <Play size={16} />
                          </button>
                          <button aria-label="Edit Playbook" className="p-2 text-[#52525b] hover:text-[#f4f6fb] hover:bg-white/10 rounded-lg transition-colors">
                            <Edit2 size={16} />
                          </button>
                        </div>

                      </div>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-[#52525b]">
                    <Search size={48} className="mb-4 opacity-20" />
                    <p>No playbooks found in {activeTab}</p>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <CreatePlaybookView onBack={() => setView('DASHBOARD')} />
        )}
      </div>
    </div>
  );
}

function CreatePlaybookView({ onBack }: { onBack: () => void }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    severity: 'High',
  });

  return (
    <div className="animate-in slide-in-from-right duration-300 max-w-4xl mx-auto">
      <div className="mb-8 flex items-center gap-4">
        <button onClick={onBack} aria-label="Back" className="p-2 hover:bg-white/5 rounded-full text-[#a6acb8] hover:text-white transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div>
           <h2 className="text-2xl font-bold text-[#f4f6fb]">Create Automation</h2>
           <p className="text-[#a6acb8] text-sm">Configure a new automated response workflow.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        <div className="md:col-span-2 space-y-6">
          <div className="bg-[#0b0c0f] border border-white/10 rounded-xl p-6 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-[#00d4c3]" />
            <h3 className="text-lg font-bold text-[#f4f6fb] mb-6 flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#111318] text-[#00d4c3] flex items-center justify-center text-xs border border-[#00d4c3]/30 shadow-[0_0_10px_-2px_#00d4c350]">1</span>
              General Information
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[#52525b] uppercase tracking-wider">Playbook Name</label>
                <input 
                  type="text" 
                  className="w-full bg-[#111318] border border-white/10 rounded-lg p-3 text-sm focus:border-[#00d4c3]/50 focus:outline-none text-[#f4f6fb] placeholder:text-[#52525b] transition-all"
                  placeholder="e.g. Excessive Login Failures Remediation"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[#52525b] uppercase tracking-wider">Description</label>
                <textarea 
                  className="w-full bg-[#111318] border border-white/10 rounded-lg p-3 text-sm focus:border-[#00d4c3]/50 focus:outline-none text-[#f4f6fb] placeholder:text-[#52525b] transition-all h-24 resize-none"
                  placeholder="Describe the objective of this playbook..."
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="bg-[#0b0c0f] border border-white/10 rounded-xl p-6 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-1 h-full bg-[#52525b]" />
             <h3 className="text-lg font-bold text-[#a6acb8] mb-6 flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#111318] text-[#52525b] flex items-center justify-center text-xs border border-white/10">2</span>
              Triggers & Conditions
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[#52525b] uppercase tracking-wider">Source</label>
                <div className="relative">
                  <select className="w-full bg-[#111318] border border-white/10 rounded-lg p-3 text-sm focus:border-[#00d4c3]/50 outline-none appearance-none text-[#f4f6fb]">
                    <option>SIEM Alert</option>
                    <option>EDR Event</option>
                    <option>Email Gateway</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52525b] pointer-events-none" size={16} />
                </div>
              </div>
              <div className="space-y-1.5">
                 <label className="text-[10px] font-bold text-[#52525b] uppercase tracking-wider">Severity Threshold</label>
                 <div className="relative">
                  <select className="w-full bg-[#111318] border border-white/10 rounded-lg p-3 text-sm focus:border-[#00d4c3]/50 outline-none appearance-none text-[#f4f6fb]">
                    <option>High & Critical</option>
                    <option>Critical Only</option>
                    <option>All Events</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52525b] pointer-events-none" size={16} />
                 </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-[#111318] border border-[#00d4c3]/20 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4 text-[#00d4c3]">
               <Zap size={20} />
               <h4 className="font-bold">Automation Preview</h4>
            </div>
            <p className="text-xs text-[#a6acb8] leading-relaxed mb-4">
              Based on your configuration, this playbook will trigger approximately <strong className="text-white">12 times per day</strong> based on historical data.
            </p>
            <div className="h-1 w-full bg-[#050505] rounded-full overflow-hidden">
               <div className="h-full bg-[#00d4c3] w-3/4" />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-[#52525b] font-mono uppercase">
               <span>Est. Noise: Low</span>
               <span>Efficiency: 94%</span>
            </div>
          </div>
          
          <button className="w-full py-4 bg-[#00d4c3] hover:bg-[#00d4c3]/90 text-black font-bold rounded-xl transition-colors shadow-[0_0_15px_-3px_#00d4c350]">
            Publish Playbook
          </button>
          <button className="w-full py-4 bg-[#111318] hover:bg-white/5 text-[#f4f6fb] font-bold rounded-xl transition-colors border border-white/10">
            Save Draft
          </button>
        </div>
      </div>
    </div>
  );
}