import { useState, useRef, useEffect } from 'react';
import {
  Users,
  Edit2,
  Key,
  Shield,
  Check,
  ChevronDown,
  Settings,
  Activity,
  FileText,
  UserPlus,
  User,
  History,
  Ban,
  Clock,
  Globe,
  Lock,
  AlertTriangle,
  Database,
  Search
} from 'lucide-react';
import gsap from 'gsap';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
type UserRole = 'Admin' | 'SOC Manager' | 'Senior Analyst' | 'Analyst';

interface SystemUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  lastLogin: string;
  status: 'Active' | 'Inactive';
}

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  target: string;
  ip: string;
}

// --- Mock Data ---
const MOCK_USERS: SystemUser[] = [
  { id: '1', username: 'a.sterling', email: 'a.sterling@insider.io', role: 'Senior Analyst', lastLogin: '2023-11-24 14:12', status: 'Active' },
  { id: '2', username: 'm.vance', email: 'm.vance@insider.io', role: 'SOC Manager', lastLogin: '2023-11-24 09:45', status: 'Active' },
];

const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 'LOG-9921', timestamp: '2023-11-24 14:15:22', user: 'a.sterling', action: 'Modified Firewall Rule', target: 'FW-US-EAST-04', ip: '10.2.40.5' },
  { id: 'LOG-9920', timestamp: '2023-11-24 14:10:05', user: 'SYSTEM', action: 'Auto-Archived Incidents', target: 'INC-2023-400..450', ip: '127.0.0.1' },
  { id: 'LOG-9919', timestamp: '2023-11-24 13:45:00', user: 'm.vance', action: 'User Provisioning', target: 'j.doe', ip: '10.2.40.12' },
  { id: 'LOG-9918', timestamp: '2023-11-24 11:20:11', user: 'm.vance', action: 'Policy Override', target: 'Endpoint-Group-B', ip: '10.2.40.12' },
];

// --- Reusable Components ---
const Toggle = ({ checked, onChange, label, desc }: { checked: boolean, onChange: (v: boolean) => void, label: string, desc?: string }) => (
  <div className="flex items-center justify-between py-3">
    <div>
      <div className="text-sm font-bold text-white">{label}</div>
      {desc && <div className="text-xs text-[#52525b] mt-0.5">{desc}</div>}
    </div>
    <button 
      onClick={() => onChange(!checked)}
      className={cn("w-10 h-5 rounded-full relative transition-colors duration-300", checked ? "bg-[#00d4c3]" : "bg-[#27272a]")}
    >
      <div className={cn("absolute top-1 left-1 w-3 h-3 bg-black rounded-full transition-transform duration-300", checked ? "translate-x-5" : "translate-x-0")} />
    </button>
  </div>
);

// --- Main Administration Panel Component ---
export default function AdministrationPanel() {
  const [view, setView] = useState<'LIST' | 'CREATE'>('LIST');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, y: 10, scale: 0.99 },
        { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power2.out' }
      );
    }
  }, [view]);

  return (
    <div className="min-h-screen bg-[#050505] text-[#f4f6fb] font-sans selection:bg-[#00d4c3]/30 p-6">
      <div ref={containerRef} className="max-w-[1400px] mx-auto">
        {view === 'LIST' ? (
          <UserManagementDashboard onAddUser={() => setView('CREATE')} />
        ) : (
          <CreateUserView onCancel={() => setView('LIST')} />
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// COMPONENT: USER MANAGEMENT DASHBOARD (UPDATED)
// ------------------------------------------------------------------

function UserManagementDashboard({ onAddUser }: { onAddUser: () => void }) {
  const [expandedSection, setExpandedSection] = useState<string>('USER_MANAGEMENT');
  const [settings, setSettings] = useState({
    mfa: true,
    sso: false,
    autoLock: true,
    autoClose: false,
    maintenance: false,
    debug: true
  });

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? '' : section);
  };

  const handleSetting = (key: keyof typeof settings, val: boolean) => {
    setSettings(prev => ({...prev, [key]: val}));
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold tracking-wide">Administration</h1>
          <span className="px-3 py-1 bg-[#111318] border border-[#00d4c3]/20 rounded-full text-[10px] font-bold text-[#00d4c3] flex items-center gap-1.5 shadow-[0_0_10px_-4px_#00d4c3]">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00d4c3]" /> ALL CHANGES SAVED
          </span>
        </div>
        <button className="bg-[#00d4c3] hover:bg-[#00d4c3]/90 text-black px-4 py-2 rounded-lg font-bold text-xs transition-colors shadow-[0_0_15px_-3px_#00d4c350]">
          Save Configuration
        </button>
      </div>

      {/* 1. User Management Section */}
      <SectionWrapper 
        id="USER_MANAGEMENT" 
        current={expandedSection} 
        toggle={toggleSection}
        icon={Users}
        title="User Management"
        desc="Manage platform access, roles, and analyst permissions."
      >
        {/* Add User Button Row */}
        <div className="flex justify-end mb-6">
          <button 
            onClick={(e) => { e.stopPropagation(); onAddUser(); }}
            className="flex items-center gap-2 bg-[#00d4c3] text-black px-4 py-2 rounded-md font-bold text-xs hover:bg-[#00d4c3]/90 transition-colors shadow-[0_0_10px_-2px_#00d4c350]"
          >
            <UserPlus size={16} /> Add New User
          </button>
        </div>

        {/* User Table */}
        <div className="border border-[#1c1c1c] rounded-lg overflow-hidden">
          <div className="grid grid-cols-12 bg-[#111318] px-4 py-3 border-b border-[#1c1c1c]">
            <div className="col-span-3 text-[10px] font-bold text-[#52525b] uppercase tracking-wider">Username</div>
            <div className="col-span-3 text-[10px] font-bold text-[#52525b] uppercase tracking-wider">Email</div>
            <div className="col-span-2 text-[10px] font-bold text-[#52525b] uppercase tracking-wider">Role</div>
            <div className="col-span-1 text-[10px] font-bold text-[#52525b] uppercase tracking-wider">Status</div>
            <div className="col-span-2 text-[10px] font-bold text-[#52525b] uppercase tracking-wider">Last Login</div>
            <div className="col-span-1 text-[10px] font-bold text-[#52525b] uppercase tracking-wider text-right">Actions</div>
          </div>
          
          {MOCK_USERS.map((user) => (
            <div key={user.id} className="grid grid-cols-12 px-4 py-4 border-b border-[#1c1c1c] items-center hover:bg-white/[0.02] transition-colors group">
              <div className="col-span-3 font-bold text-sm text-white">{user.username}</div>
              <div className="col-span-3 text-sm text-[#a1a1aa]">{user.email}</div>
              <div className="col-span-2">
                <div className="inline-flex items-center justify-between w-40 px-3 py-1.5 bg-[#111318] border border-[#27272a] rounded text-xs text-[#a1a1aa]">
                  {user.role} <ChevronDown size={12} />
                </div>
              </div>
              <div className="col-span-1">
                <span className="bg-[#00d4c3]/10 text-[#00d4c3] border border-[#00d4c3]/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                  {user.status}
                </span>
              </div>
              <div className="col-span-2 text-xs text-[#52525b] font-mono">{user.lastLogin}</div>
              <div className="col-span-1 flex justify-end gap-3 text-[#52525b]">
                <button className="hover:text-white transition-colors"><Edit2 size={14} /></button>
                <button className="hover:text-white transition-colors"><History size={14} /></button>
                <button className="hover:text-[#ef4444] transition-colors"><Ban size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </SectionWrapper>

      {/* 2. Authentication Settings */}
      <SectionWrapper 
        id="AUTH_SETTINGS" 
        current={expandedSection} 
        toggle={toggleSection}
        icon={Shield}
        title="Authentication Settings"
        desc="Configure password policies, MFA enforcement and session behavior."
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <div className="space-y-4">
              <h4 className="text-xs font-bold text-[#00d4c3] uppercase tracking-wider mb-2">Login Security</h4>
              <div className="bg-[#111318] rounded-xl border border-[#1c1c1c] p-4">
                 <Toggle 
                    label="Enforce Multi-Factor Authentication (MFA)" 
                    desc="Require all users to verify identity via authenticator app."
                    checked={settings.mfa}
                    onChange={(v) => handleSetting('mfa', v)}
                 />
                 <div className="border-t border-[#1c1c1c] my-1" />
                 <Toggle 
                    label="Single Sign-On (SSO)" 
                    desc="Allow login via SAML/OIDC Identity Providers."
                    checked={settings.sso}
                    onChange={(v) => handleSetting('sso', v)}
                 />
              </div>
           </div>

           <div className="space-y-4">
              <h4 className="text-xs font-bold text-[#00d4c3] uppercase tracking-wider mb-2">Session Policy</h4>
              <div className="bg-[#111318] rounded-xl border border-[#1c1c1c] p-4 space-y-4">
                 <div>
                    <label className="text-xs font-bold text-[#a1a1aa] uppercase mb-2 flex items-center gap-2">
                       <Clock size={12} /> Session Timeout (Minutes)
                    </label>
                    <input type="number" defaultValue={60} className="w-full bg-[#0b0c0f] border border-[#27272a] rounded-lg p-2.5 text-sm text-white focus:border-[#00d4c3] focus:outline-none" />
                 </div>
                 <div>
                    <label className="text-xs font-bold text-[#a1a1aa] uppercase mb-2 flex items-center gap-2">
                       <Lock size={12} /> Password Rotation Policy
                    </label>
                    <select className="w-full bg-[#0b0c0f] border border-[#27272a] rounded-lg p-2.5 text-sm text-white focus:border-[#00d4c3] focus:outline-none">
                       <option>Every 90 Days</option>
                       <option>Every 60 Days</option>
                       <option>Every 30 Days</option>
                       <option>Never</option>
                    </select>
                 </div>
              </div>
           </div>
        </div>
      </SectionWrapper>

      {/* 3. SOC Configuration */}
      <SectionWrapper 
        id="SOC_CONFIG" 
        current={expandedSection} 
        toggle={toggleSection}
        icon={Settings}
        title="SOC Operational Configuration"
        desc="Customize alert severity logic, auto-ticketing and shift boundaries."
      >
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-[#111318] border border-[#1c1c1c] rounded-xl p-5">
               <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                 <AlertTriangle size={16} className="text-[#00d4c3]" /> Risk Scoring Sensitivity
               </h4>
               <p className="text-xs text-[#a1a1aa] mb-6">Adjusting this slider affects how aggressively the system classifies behavioral anomalies as incidents.</p>
               
               <div className="px-2">
                 <input type="range" min="1" max="100" defaultValue="75" className="w-full h-2 bg-[#27272a] rounded-lg appearance-none cursor-pointer accent-[#00d4c3]" />
                 <div className="flex justify-between mt-2 text-[10px] font-bold text-[#52525b] uppercase tracking-wider">
                    <span>Conservative (Less Noise)</span>
                    <span>Aggressive (More Detection)</span>
                 </div>
               </div>
            </div>

            <div className="bg-[#111318] border border-[#1c1c1c] rounded-xl p-5">
               <h4 className="text-sm font-bold text-white mb-4">Automation</h4>
               <Toggle 
                  label="Auto-Close False Positives" 
                  desc="Resolve incidents marked as FP by AI."
                  checked={settings.autoClose}
                  onChange={(v) => handleSetting('autoClose', v)}
               />
               <div className="border-t border-[#1c1c1c] my-2" />
               <div className="py-2">
                 <label className="text-xs font-bold text-[#a1a1aa] uppercase mb-2 block">Default Assignee</label>
                 <select className="w-full bg-[#0b0c0f] border border-[#27272a] rounded-lg p-2 text-xs text-white focus:border-[#00d4c3] focus:outline-none">
                    <option>Round Robin (Active Shift)</option>
                    <option>Current SOC Manager</option>
                    <option>Unassigned</option>
                 </select>
               </div>
            </div>
         </div>
      </SectionWrapper>

      {/* 4. System Behavior */}
      <SectionWrapper 
        id="SYS_DEFAULTS" 
        current={expandedSection} 
        toggle={toggleSection}
        icon={Activity}
        title="System Behavior & Defaults"
        desc="Manage data retention, maintenance windows and system-wide logging."
      >
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#111318] border border-[#1c1c1c] rounded-xl p-5">
               <div className="flex items-center gap-3 mb-4 text-[#a1a1aa]">
                  <Database size={18} />
                  <span className="text-sm font-bold text-white">Data Retention Policy</span>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-[#52525b] uppercase mb-1 block">Hot Storage</label>
                    <select className="w-full bg-[#0b0c0f] border border-[#27272a] rounded p-2 text-sm text-white">
                       <option>90 Days</option>
                       <option>6 Months</option>
                       <option>1 Year</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#52525b] uppercase mb-1 block">Cold Archive</label>
                    <select className="w-full bg-[#0b0c0f] border border-[#27272a] rounded p-2 text-sm text-white">
                       <option>1 Year</option>
                       <option>3 Years</option>
                       <option>7 Years</option>
                    </select>
                  </div>
               </div>
            </div>

            <div className="bg-[#111318] border border-[#1c1c1c] rounded-xl p-5">
               <div className="flex items-center gap-3 mb-4 text-[#a1a1aa]">
                  <Globe size={18} />
                  <span className="text-sm font-bold text-white">System Status</span>
               </div>
               <Toggle 
                  label="Maintenance Mode" 
                  desc="Suspend all non-admin access immediately."
                  checked={settings.maintenance}
                  onChange={(v) => handleSetting('maintenance', v)}
               />
            </div>
         </div>
      </SectionWrapper>

      {/* 5. Audit Logs */}
      <SectionWrapper 
        id="AUDIT_LOGS" 
        current={expandedSection} 
        toggle={toggleSection}
        icon={FileText}
        title="Audit Logs"
        desc="Immutable record of administrative actions and system modifications."
      >
        <div className="flex items-center gap-2 mb-4 bg-[#111318] border border-[#27272a] p-2 rounded-lg max-w-md">
           <Search size={14} className="text-[#52525b]" />
           <input type="text" placeholder="Search by User, Action ID or IP..." className="bg-transparent border-none outline-none text-xs w-full text-white placeholder-[#52525b]" />
        </div>

        <div className="border border-[#1c1c1c] rounded-lg overflow-hidden">
          <div className="grid grid-cols-12 bg-[#111318] px-4 py-2 border-b border-[#1c1c1c]">
            <div className="col-span-2 text-[10px] font-bold text-[#52525b] uppercase">Timestamp</div>
            <div className="col-span-2 text-[10px] font-bold text-[#52525b] uppercase">User</div>
            <div className="col-span-3 text-[10px] font-bold text-[#52525b] uppercase">Action</div>
            <div className="col-span-3 text-[10px] font-bold text-[#52525b] uppercase">Target</div>
            <div className="col-span-2 text-[10px] font-bold text-[#52525b] uppercase text-right">Source IP</div>
          </div>
          <div className="bg-[#0b0c0f] max-h-[300px] overflow-y-auto">
             {MOCK_AUDIT_LOGS.map((log) => (
                <div key={log.id} className="grid grid-cols-12 px-4 py-3 border-b border-[#1c1c1c] hover:bg-white/[0.02] transition-colors text-xs font-mono">
                   <div className="col-span-2 text-[#a1a1aa]">{log.timestamp}</div>
                   <div className="col-span-2 text-[#00d4c3]">{log.user}</div>
                   <div className="col-span-3 text-white">{log.action}</div>
                   <div className="col-span-3 text-[#a1a1aa] truncate">{log.target}</div>
                   <div className="col-span-2 text-right text-[#52525b]">{log.ip}</div>
                </div>
             ))}
          </div>
          <div className="bg-[#111318] p-2 flex justify-center border-t border-[#1c1c1c]">
             <button className="text-[10px] font-bold text-[#00d4c3] uppercase hover:text-white transition-colors">View Full Archive</button>
          </div>
        </div>
      </SectionWrapper>
    </div>
  );
}

// Helper component for Accordion Sections
function SectionWrapper({ 
  id, 
  current, 
  toggle, 
  icon: Icon, 
  title, 
  desc, 
  children 
}: { 
  id: string, 
  current: string, 
  toggle: (id: string) => void, 
  icon: any, 
  title: string, 
  desc: string, 
  children: React.ReactNode 
}) {
  const isOpen = current === id;

  return (
    <div className={cn(
      "border rounded-lg overflow-hidden transition-all duration-300",
      isOpen ? "bg-[#0b0c0f] border-[#1c1c1c]" : "bg-[#0b0c0f] border-[#1c1c1c] opacity-90 hover:opacity-100"
    )}>
      <div 
        onClick={() => toggle(id)}
        className="p-6 flex items-start justify-between cursor-pointer hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-start gap-4">
          <div className={cn("mt-1 transition-colors duration-300", isOpen ? "text-[#00d4c3]" : "text-[#52525b]")}>
             <Icon size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">{title}</h3>
            <p className="text-xs text-[#6b7280] mt-1">{desc}</p>
          </div>
        </div>
        <ChevronDown 
          className={cn("text-[#6b7280] transition-transform duration-300", isOpen ? "rotate-180" : "")} 
        />
      </div>

      {isOpen && (
        <div className="px-6 pb-6 animate-in fade-in slide-in-from-top-2 duration-300">
           {children}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------
// VIEW 2: CREATE USER VIEW (Kept as is from your prompt)
// ------------------------------------------------------------------

function CreateUserView({ onCancel }: { onCancel: () => void }) {
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    isActive: true,
    role: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
           <button onClick={onCancel} className="text-[#52525b] hover:text-white transition-colors">
              <span className="text-[10px] font-bold uppercase tracking-wider mb-1 block">Administration &gt; Add New User</span>
           </button>
        </div>
        <span className="px-3 py-1 bg-[#111318] border border-[#00d4c3]/20 rounded-full text-[10px] font-bold text-[#00d4c3] flex items-center gap-1.5 shadow-[0_0_10px_-4px_#00d4c3]">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00d4c3]" /> READY TO CREATE
        </span>
      </div>

      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-lg bg-[#00d4c3]/10 flex items-center justify-center text-[#00d4c3] border border-[#00d4c3]/20">
           <UserPlus size={24} />
        </div>
        <div>
           <h1 className="text-2xl font-bold text-white">Add New User</h1>
           <p className="text-[#a1a1aa] text-sm">Provision a new account with SOC-standard permissions.</p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Left Column: Form */}
        <div className="col-span-8 space-y-6">
          
          {/* User Information */}
          <div className="bg-[#0b0c0f] border border-[#1c1c1c] rounded-xl p-6">
             <h3 className="text-xs font-bold text-[#52525b] uppercase tracking-wider mb-6 flex items-center gap-2">
                <User size={14} /> User Information
             </h3>
             
             <div className="grid grid-cols-2 gap-6 mb-6">
               <div>
                  <label className="text-[10px] font-bold text-[#a1a1aa] uppercase mb-2 block">Full Name <span className="text-[#ef4444]">*</span></label>
                  <input 
                    type="text" 
                    value={formData.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    placeholder="John Doe"
                    className="w-full bg-[#111318] border border-[#27272a] rounded-lg p-3 text-sm focus:border-[#00d4c3] focus:outline-none transition-colors"
                  />
               </div>
               <div>
                  <label className="text-[10px] font-bold text-[#a1a1aa] uppercase mb-2 block">Username <span className="text-[#ef4444]">*</span></label>
                  <input 
                    type="text" 
                    value={formData.username}
                    onChange={(e) => handleChange('username', e.target.value)}
                    placeholder="j.doe"
                    className="w-full bg-[#111318] border border-[#27272a] rounded-lg p-3 text-sm focus:border-[#00d4c3] focus:outline-none transition-colors"
                  />
               </div>
             </div>

             <div className="mb-6">
                <label className="text-[10px] font-bold text-[#a1a1aa] uppercase mb-2 block">Email Address <span className="text-[#ef4444]">*</span></label>
                <input 
                   type="email" 
                   value={formData.email}
                   onChange={(e) => handleChange('email', e.target.value)}
                   placeholder="john.doe@enterprise.com"
                   className="w-full bg-[#111318] border border-[#27272a] rounded-lg p-3 text-sm focus:border-[#00d4c3] focus:outline-none transition-colors"
                />
             </div>

             <div>
                <label className="text-[10px] font-bold text-[#a1a1aa] uppercase mb-3 block">Account Status</label>
                <div className="flex items-center gap-4">
                   <button 
                     onClick={() => handleChange('isActive', true)}
                     className={cn("flex items-center gap-2 text-sm font-bold transition-colors", formData.isActive ? "text-[#00d4c3]" : "text-[#52525b]")}
                   >
                     {formData.isActive ? <div className="w-4 h-4 rounded-full border-[4px] border-[#00d4c3]" /> : <div className="w-4 h-4 rounded-full border border-[#52525b]" />}
                     Active
                   </button>
                   <button 
                     onClick={() => handleChange('isActive', false)}
                     className={cn("flex items-center gap-2 text-sm font-bold transition-colors", !formData.isActive ? "text-[#00d4c3]" : "text-[#52525b]")}
                   >
                     {!formData.isActive ? <div className="w-4 h-4 rounded-full border-[4px] border-[#00d4c3]" /> : <div className="w-4 h-4 rounded-full border border-[#52525b]" />}
                     Disabled
                   </button>
                </div>
             </div>
          </div>

          {/* Role Assignment */}
          <div className="bg-[#0b0c0f] border border-[#1c1c1c] rounded-xl p-6">
             <h3 className="text-xs font-bold text-[#52525b] uppercase tracking-wider mb-6 flex items-center gap-2">
                <Shield size={14} /> Role Assignment
             </h3>
             <div className="mb-4">
                <label className="text-[10px] font-bold text-[#a1a1aa] uppercase mb-2 block">Role <span className="text-[#ef4444]">*</span></label>
                <div className="relative">
                  <select 
                     onChange={(e) => handleChange('role', e.target.value)}
                     className="w-full bg-[#111318] border border-[#27272a] rounded-lg p-3 text-sm focus:border-[#00d4c3] focus:outline-none appearance-none text-[#f4f6fb]"
                  >
                     <option value="">Select a role...</option>
                     <option value="Admin">Admin</option>
                     <option value="SOC Manager">SOC Manager</option>
                     <option value="Senior Analyst">Senior Analyst</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52525b] pointer-events-none" size={16} />
                </div>
             </div>
             <div className="flex items-center gap-2 text-[#52525b] text-xs">
                <Shield size={12} className="text-[#00d4c3]" />
                Roles follow predefined SOC-standard permissions. No permission customization allowed.
             </div>
          </div>

          {/* Password Setup */}
          <div className="bg-[#0b0c0f] border border-[#1c1c1c] rounded-xl p-6">
             <h3 className="text-xs font-bold text-[#52525b] uppercase tracking-wider mb-6 flex items-center gap-2">
                <Key size={14} /> Password Setup
             </h3>
             
             <div className="mb-6">
                <label className="text-[10px] font-bold text-[#a1a1aa] uppercase mb-2 block">Password Method</label>
                <div className="w-full bg-[#111318]/50 border border-[#00d4c3] rounded-lg p-3 flex items-center gap-2 text-[#00d4c3] text-sm font-bold">
                   <Key size={14} /> Set temporary password manually
                </div>
             </div>

             <div className="grid grid-cols-2 gap-6 mb-6">
               <div>
                  <label className="text-[10px] font-bold text-[#a1a1aa] uppercase mb-2 block">Temporary Password <span className="text-[#ef4444]">*</span></label>
                  <input 
                    type="password" 
                    placeholder="••••••••••••"
                    className="w-full bg-[#111318] border border-[#27272a] rounded-lg p-3 text-sm focus:border-[#00d4c3] focus:outline-none transition-colors"
                  />
               </div>
               <div>
                  <label className="text-[10px] font-bold text-[#a1a1aa] uppercase mb-2 block">Confirm Password <span className="text-[#ef4444]">*</span></label>
                  <input 
                    type="password" 
                    placeholder="••••••••••••"
                    className="w-full bg-[#111318] border border-[#27272a] rounded-lg p-3 text-sm focus:border-[#00d4c3] focus:outline-none transition-colors"
                  />
               </div>
             </div>

             <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded bg-[#00d4c3] flex items-center justify-center text-black mt-0.5">
                   <Check size={14} strokeWidth={4} />
                </div>
                <div>
                   <p className="text-sm font-bold text-white">Force password change on first login</p>
                   <p className="text-xs text-[#52525b]">User will be required to set a new password on first login.</p>
                </div>
             </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-4 pt-4">
             <button className="bg-[#00d4c3] text-black font-bold px-6 py-3 rounded-lg hover:bg-[#00d4c3]/90 transition-colors shadow-[0_0_15px_-3px_#00d4c350]">
                Create User
             </button>
             <button onClick={onCancel} className="bg-[#111318] text-[#a1a1aa] font-bold px-6 py-3 rounded-lg hover:bg-[#1c1c1e] hover:text-white transition-colors border border-[#27272a]">
                Cancel
             </button>
          </div>

        </div>

        {/* Right Column: Review Summary */}
        <div className="col-span-4">
           <div className="sticky top-6 bg-[#0b0c0f] border border-[#1c1c1c] rounded-xl p-6">
             <h3 className="text-xs font-bold text-[#52525b] uppercase tracking-wider mb-8">Review Summary</h3>
             
             <div className="flex flex-col items-center mb-8">
                <div className="w-20 h-20 rounded-full border-2 border-dashed border-[#27272a] flex items-center justify-center text-[#52525b] mb-4">
                   <User size={32} />
                </div>
                <div className="text-center">
                   <div className="text-sm font-bold text-white">{formData.fullName || '-'}</div>
                   <div className="text-[10px] font-bold text-[#52525b] uppercase tracking-wider mt-1">Full Name</div>
                </div>
             </div>

             <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-[#1c1c1c]">
                   <span className="text-[10px] font-bold text-[#52525b] uppercase">Username</span>
                   <span className="text-sm text-[#a1a1aa] font-mono">{formData.username || '-'}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-[#1c1c1c]">
                   <span className="text-[10px] font-bold text-[#52525b] uppercase">Role</span>
                   {formData.role ? (
                      <span className="text-xs bg-[#00d4c3]/10 text-[#00d4c3] px-2 py-0.5 rounded border border-[#00d4c3]/20 font-bold">{formData.role}</span>
                   ) : (
                      <span className="text-[10px] bg-[#27272a] text-[#52525b] px-2 py-0.5 rounded font-bold uppercase">Not Assigned</span>
                   )}
                </div>
                <div className="flex items-center justify-between py-3 border-b border-[#1c1c1c]">
                   <span className="text-[10px] font-bold text-[#52525b] uppercase">Account Status</span>
                   <span className={cn("flex items-center gap-1.5 text-xs font-bold uppercase", formData.isActive ? "text-[#00d4c3]" : "text-[#52525b]")}>
                      <div className={cn("w-1.5 h-1.5 rounded-full", formData.isActive ? "bg-[#00d4c3]" : "bg-[#52525b]")} />
                      {formData.isActive ? 'Active' : 'Disabled'}
                   </span>
                </div>
             </div>

             <div className="mt-6 bg-[#2a1705] border border-[#d97706]/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                   <div className="text-[#d97706] mt-0.5 font-bold">!</div>
                   <p className="text-[11px] text-[#d97706] leading-relaxed">
                      Please review the details above before confirming user creation. This action will be logged in audit trails.
                   </p>
                </div>
             </div>

           </div>
        </div>
      </div>
    </div>
  );
}