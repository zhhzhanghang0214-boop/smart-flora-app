import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  ScanLine, 
  Plus, 
  Droplets, 
  Zap, 
  Sprout, 
  Settings, 
  ChevronRight, 
  LineChart, 
  LogOut,
  ThermometerSun,
  Thermometer,
  ArrowRight,
  Camera,
  Edit2,
  Info,
  Trash2,
  Calendar,
  ShieldCheck,
  Hash,
  Fingerprint,
  Loader2,
  MessageSquare,
  ShoppingBag,
  User,
  LayoutGrid,
  CheckCircle2,
  UserPlus
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

import { api } from './services/api';
import { Pot, UserSession, ViewState, PotSettings } from './types';
import { Button, Card, Header, ProgressRing, Slider, Toggle, RangeSlider, Toast } from './components/Components';

// Dashboard specific tabs
type DashboardTab = 'DEVICES' | 'DISCUSSION' | 'SHOP' | 'APP_SETTINGS';

export default function App() {
  const [view, setView] = useState<ViewState>('BOOT');
  const [activeTab, setActiveTab] = useState<DashboardTab>('DEVICES');
  const [session, setSession] = useState<UserSession | null>(null);
  const [savedSessions, setSavedSessions] = useState<UserSession[]>([]);
  const [pots, setPots] = useState<Pot[]>([]);
  const [selectedPotId, setSelectedPotId] = useState<string | null>(null);
  const [historyMode, setHistoryMode] = useState<'MOISTURE' | 'TEMPERATURE'>('MOISTURE');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; show: boolean }>({ message: '', show: false });

  // Computed selected pot
  const selectedPot = pots.find(p => p.id === selectedPotId);

  // --- Initialization ---

  useEffect(() => {
    const initApp = async () => {
      const storedSession = api.getStoredSession();
      const allSessions = api.getAllSessions();
      setSavedSessions(allSessions);

      if (storedSession) {
        try {
          // In real app, we might re-verify token here
          const storedPots = await api.getPots();
          setSession(storedSession);
          if (storedPots.length > 0) {
            setPots(storedPots);
          }
          setView('DASHBOARD');
          return;
        } catch (e) {
          console.error("Failed to restore session data", e);
        }
      }
      // Fallback to login if no session or no devices found
      setView('LOGIN');
    };
    
    initApp();
  }, []);

  // --- Actions ---

  const handleLogin = async () => {
    setLoading(true);
    try {
      // Simulate QR Scan
      const sessionData = await api.loginWithQRCode('mock_qr_data');
      setSession(sessionData);
      
      // Update saved sessions list
      const updatedSessions = api.getAllSessions();
      setSavedSessions(updatedSessions);
      
      // Fetch initial data
      const potsData = await api.getPots();
      setPots(potsData);
      
      setView('DASHBOARD');
      setActiveTab('DEVICES');
    } catch (error) {
      console.error(error);
      alert("Failed to bind device. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchAccount = (anonymousId: string) => {
    const newSession = api.switchSession(anonymousId);
    if (newSession) {
       setSession(newSession);
       // In a real app, we would reload pots for this user here
       // setPots(newData);
    }
  };

  const handleUpdateUserName = (name: string) => {
    if (session) {
      api.updateSessionName(session.anonymousId, name);
      setSession({ ...session, userName: name });
      setSavedSessions(api.getAllSessions());
    }
  };

  const refreshPots = async () => {
    const data = await api.getPots();
    setPots(data);
  };

  const handleSaveConfiguration = async (newSettings: PotSettings, newImage?: string, newName?: string) => {
    if (!selectedPotId) return;
    setLoading(true);
    try {
      const promises: Promise<any>[] = [
        api.updateSettings(selectedPotId, newSettings)
      ];
      
      if (newImage) {
        promises.push(api.updatePotImage(selectedPotId, newImage));
      }

      if (newName && newName !== selectedPot?.name) {
        promises.push(api.updatePotName(selectedPotId, newName));
      }

      await Promise.all(promises);
      await refreshPots(); // Refresh local state
      setView('DETAIL'); // Go back
    } catch (e) {
      alert("Failed to save changes");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDevice = async () => {
    if (!selectedPotId) return;
    
    if (window.confirm("Are you sure you want to delete this device? This action cannot be undone.")) {
      setLoading(true);
      try {
        await api.deletePot(selectedPotId);
        await refreshPots();
        setSelectedPotId(null);
        setView('DASHBOARD');
        setActiveTab('DEVICES');
        alert("Device removed");
      } catch (e) {
        alert("Failed to delete device");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleLogout = () => {
    api.logout();
    setSession(null);
    setPots([]);
    setSelectedPotId(null);
    setView('LOGIN');
    setActiveTab('DEVICES');
  };

  const openHistory = (mode: 'MOISTURE' | 'TEMPERATURE') => {
    setHistoryMode(mode);
    setView('HISTORY');
  };

  const showToast = (message: string) => {
    setToast({ message, show: true });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, show: false }));
  };

  // --- Views ---

  const BootView = () => (
    <div className="flex flex-col items-center justify-center h-full bg-white">
       <div className="relative">
         <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin"></div>
         <div className="absolute inset-0 flex items-center justify-center">
            <Sprout className="w-6 h-6 text-emerald-600" />
         </div>
       </div>
       <p className="mt-4 text-emerald-800 font-medium animate-pulse">Growing your garden...</p>
    </div>
  );

  const LoginView = () => (
    <div className="flex flex-col items-center justify-center h-full p-6 bg-gradient-to-b from-emerald-50 to-white relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-64 bg-emerald-500 rounded-b-[3rem] -z-10 opacity-10"></div>
      
      <div className="w-32 h-32 bg-emerald-100 rounded-full flex items-center justify-center mb-8 shadow-inner">
        <Sprout className="w-16 h-16 text-emerald-600" />
      </div>

      <h1 className="text-3xl font-bold text-gray-900 mb-2">SmartFlora</h1>
      <p className="text-gray-500 text-center mb-12 max-w-xs">
        Connect to your intelligent plant pot to manage watering and monitor health.
      </p>

      <div className="w-full max-w-xs space-y-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 flex flex-col items-center">
          <ScanLine className="w-16 h-16 text-gray-800 mb-4 animate-pulse" />
          <p className="text-sm text-gray-400 font-medium mb-6">Align QR Code within frame</p>
          <Button onClick={handleLogin} isLoading={loading}>
            Scan QR to Connect
          </Button>
        </div>
      </div>
      
      <p className="mt-8 text-xs text-gray-400">No account required. Anonymously secure.</p>
    </div>
  );

  // --- Dashboard Tab Content ---

  const DevicesTab = () => (
    <div className="p-4 space-y-4 pb-24">
      {pots.map(pot => (
        <Card 
          key={pot.id} 
          onClick={() => { setSelectedPotId(pot.id); setView('DETAIL'); }}
          className="flex items-center gap-4 hover:shadow-md transition-all"
        >
          <img 
            src={pot.image} 
            alt={pot.name} 
            className="w-20 h-20 rounded-2xl object-cover bg-gray-100 shadow-sm"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 text-lg truncate">{pot.name}</h3>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <div className="flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                <Droplets className="w-3 h-3" />
                {pot.soilMoisture}%
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                <Thermometer className="w-3 h-3" />
                {pot.temperature}°C
              </div>
              {pot.batteryLevel < 20 && (
                <div className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
                  <Zap className="w-3 h-3" />
                  {pot.batteryLevel}%
                </div>
              )}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-300" />
        </Card>
      ))}

      <button className="w-full py-4 border-2 border-dashed border-gray-300 rounded-3xl text-gray-400 font-medium flex items-center justify-center gap-2 hover:bg-gray-50 hover:border-emerald-300 hover:text-emerald-600 transition-all">
        <Plus className="w-5 h-5" />
        Add New Pot
      </button>
    </div>
  );

  const DiscussionTab = () => (
    <div className="p-4 pb-24 flex flex-col items-center justify-center min-h-full text-center">
       <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-4">
          <MessageSquare className="w-10 h-10 text-blue-400" />
       </div>
       <h2 className="text-xl font-bold text-gray-900">Community Garden</h2>
       <p className="text-gray-500 mt-2 max-w-xs">Share your growing tips and ask questions to fellow plant lovers.</p>
       <span className="mt-6 px-4 py-2 bg-gray-100 text-gray-400 rounded-full text-sm font-medium">Coming Soon</span>
    </div>
  );

  const ShopTab = () => (
    <div className="p-4 pb-24 flex flex-col items-center justify-center min-h-full text-center">
       <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mb-4">
          <ShoppingBag className="w-10 h-10 text-purple-400" />
       </div>
       <h2 className="text-xl font-bold text-gray-900">Plant Shop</h2>
       <p className="text-gray-500 mt-2 max-w-xs">Purchase new smart pots, seeds, and accessories for your garden.</p>
       <span className="mt-6 px-4 py-2 bg-gray-100 text-gray-400 rounded-full text-sm font-medium">Coming Soon</span>
    </div>
  );

  const AppSettingsTab = () => {
    const [editingName, setEditingName] = useState(session?.userName || '');
    
    useEffect(() => {
        setEditingName(session?.userName || '');
    }, [session]);

    return (
      <div className="p-4 pb-24 space-y-6">
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
               <User className="w-7 h-7 text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-col">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">User Name</label>
                  <div className="flex items-center gap-2 border-b border-gray-200 focus-within:border-emerald-500 pb-1 transition-colors">
                      <input 
                          type="text"
                          value={editingName} 
                          onChange={(e) => setEditingName(e.target.value)} 
                          onBlur={() => handleUpdateUserName(editingName)}
                          onKeyDown={(e) => { if(e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                          className="font-bold text-gray-900 bg-transparent outline-none w-full text-lg"
                          placeholder="Enter your name"
                      />
                      <Edit2 className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  </div>
              </div>
              <p className="text-xs text-gray-400 font-mono mt-2 flex items-center gap-1">
                  <Hash className="w-3 h-3" />
                  {session?.anonymousId || 'Not connected'}
              </p>
            </div>
          </div>
        </Card>

        <div className="space-y-2">
          <div className="flex items-center justify-between ml-1">
             <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Switch Accounts</h3>
             <span className="text-xs text-gray-400">{savedSessions.length} saved</span>
          </div>
          <Card className="!p-0 overflow-hidden divide-y divide-gray-100">
             {savedSessions.map((s) => (
                 <button 
                    key={s.anonymousId}
                    onClick={() => handleSwitchAccount(s.anonymousId)}
                    className={`w-full flex items-center justify-between p-4 transition-colors ${s.anonymousId === session?.anonymousId ? 'bg-emerald-50/50' : 'hover:bg-gray-50'}`}
                 >
                    <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${s.anonymousId === session?.anonymousId ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-400'}`}>
                            <User className="w-4 h-4" />
                        </div>
                        <div className="text-left">
                            <p className={`font-semibold text-sm ${s.anonymousId === session?.anonymousId ? 'text-emerald-900' : 'text-gray-700'}`}>
                                {s.userName}
                            </p>
                            <p className="text-[10px] text-gray-400 font-mono">{s.anonymousId}</p>
                        </div>
                    </div>
                    {s.anonymousId === session?.anonymousId && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    )}
                 </button>
             ))}
             <button 
                onClick={() => setView('LOGIN')}
                className="w-full flex items-center gap-3 p-4 text-emerald-600 font-medium hover:bg-emerald-50 transition-colors"
             >
                 <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
                    <UserPlus className="w-4 h-4" />
                 </div>
                 Connect Another Device
             </button>
          </Card>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">General</h3>
          <Card className="!p-0 overflow-hidden">
            <button className="w-full flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
              <span className="text-gray-700 font-medium">Notifications</span>
              <ChevronRight className="w-5 h-5 text-gray-300" />
            </button>
            <button className="w-full flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
              <span className="text-gray-700 font-medium">Language</span>
              <span className="flex items-center gap-2 text-gray-400 text-sm">
                 English <ChevronRight className="w-5 h-5 text-gray-300" />
              </span>
            </button>
            <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
              <span className="text-gray-700 font-medium">Privacy Policy</span>
              <ChevronRight className="w-5 h-5 text-gray-300" />
            </button>
          </Card>
        </div>

        <div className="pt-4">
          <Button variant="danger" onClick={handleLogout} className="justify-center">
             <LogOut className="w-5 h-5" />
             Logout Current Session
          </Button>
          <p className="text-center text-xs text-gray-400 mt-4">
            Logging out will remove the current session from this device's local storage.
          </p>
        </div>
      </div>
    );
  };

  const DashboardView = () => {
    const titles = {
      'DEVICES': 'My Garden',
      'DISCUSSION': 'Discussion',
      'SHOP': 'Shop',
      'APP_SETTINGS': 'App Settings'
    };

    return (
      <div className="h-full flex flex-col bg-gray-50 relative">
        <Header title={titles[activeTab]} />
        
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {activeTab === 'DEVICES' && <DevicesTab />}
          {activeTab === 'DISCUSSION' && <DiscussionTab />}
          {activeTab === 'SHOP' && <ShopTab />}
          {activeTab === 'APP_SETTINGS' && <AppSettingsTab />}
        </div>

        {/* Bottom Navigation */}
        <div className="flex-none bg-white border-t border-gray-200 shadow-lg z-40 pb-[env(safe-area-inset-bottom)]">
          <div className="flex justify-around items-center h-16 max-w-md mx-auto">
            <button 
              onClick={() => setActiveTab('DEVICES')}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === 'DEVICES' ? 'text-emerald-600' : 'text-gray-400 hover:text-gray-500'}`}
            >
              <Sprout className="w-6 h-6" />
              <span className="text-[10px] font-medium">My Garden</span>
            </button>
            <button 
              onClick={() => setActiveTab('DISCUSSION')}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === 'DISCUSSION' ? 'text-emerald-600' : 'text-gray-400 hover:text-gray-500'}`}
            >
              <MessageSquare className="w-6 h-6" />
              <span className="text-[10px] font-medium">Discussion</span>
            </button>
            <button 
              onClick={() => setActiveTab('SHOP')}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === 'SHOP' ? 'text-emerald-600' : 'text-gray-400 hover:text-gray-500'}`}
            >
              <ShoppingBag className="w-6 h-6" />
              <span className="text-[10px] font-medium">Shop</span>
            </button>
            <button 
              onClick={() => setActiveTab('APP_SETTINGS')}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === 'APP_SETTINGS' ? 'text-emerald-600' : 'text-gray-400 hover:text-gray-500'}`}
            >
              <Settings className="w-6 h-6" />
              <span className="text-[10px] font-medium">Settings</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const PotDetailView = () => {
    if (!selectedPot) return null;

    return (
      <div className="h-full flex flex-col bg-gray-50">
        <Header 
          title={selectedPot.name} 
          onBack={() => setView('DASHBOARD')}
          rightAction={
            <button onClick={() => setView('SETTINGS')} className="p-2 bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          }
        />

        <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-8">
          {/* Main Status Cards Grid */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="flex flex-col items-center justify-center !p-3">
              <ProgressRing 
                percentage={selectedPot.batteryLevel} 
                color={selectedPot.batteryLevel < 20 ? "text-red-500" : "text-green-500"}
                size={70}
                icon={<Zap className={`w-5 h-5 ${selectedPot.batteryLevel < 20 ? "text-red-500" : "text-green-500"}`} />}
              />
              <span className="text-xs font-medium text-gray-500 mt-2">Battery</span>
            </Card>

            <Card className="flex flex-col items-center justify-center !p-3">
              <ProgressRing 
                percentage={selectedPot.waterLevel} 
                color="text-blue-500"
                size={70}
                icon={<Droplets className="w-5 h-5 text-blue-500" />}
              />
              <span className="text-xs font-medium text-gray-500 mt-2">Tank Level</span>
            </Card>

            <Card className="flex flex-col items-center justify-center !p-3">
              <ProgressRing 
                percentage={selectedPot.soilMoisture} 
                color="text-emerald-600"
                size={70}
                icon={<Sprout className="w-5 h-5 text-emerald-600" />}
              />
              <span className="text-xs font-medium text-gray-500 mt-2">Moisture</span>
            </Card>

             <Card className="flex flex-col items-center justify-center !p-3">
              <div className="relative flex items-center justify-center w-[70px] h-[70px] rounded-full bg-amber-50">
                <Thermometer className="w-8 h-8 text-amber-500" />
              </div>
              <span className="text-xl font-bold text-gray-800 -mt-1">{selectedPot.temperature}°C</span>
              <span className="text-xs font-medium text-gray-500">Temperature</span>
            </Card>
          </div>

          {/* Quick Info */}
          <Card className="flex items-center justify-between bg-gradient-to-r from-emerald-500 to-teal-600 text-white !border-none shadow-emerald-200">
            <div>
              <p className="text-emerald-100 text-sm font-medium mb-1">Status</p>
              <h3 className="text-xl font-bold">Healthy & Hydrated</h3>
            </div>
            <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
              <Sprout className="w-6 h-6 text-white" />
            </div>
          </Card>

          {/* Moisture History Teaser */}
          <div>
             <div className="flex items-center justify-between px-2 mb-2">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-emerald-500" /> Moisture History
                </h3>
                <button 
                  onClick={() => openHistory('MOISTURE')}
                  className="text-emerald-600 text-sm font-medium flex items-center gap-1"
                >
                  View <ArrowRight className="w-4 h-4" />
                </button>
             </div>
             <Card onClick={() => openHistory('MOISTURE')} className="!p-0 overflow-hidden cursor-pointer hover:shadow-md h-32 relative group">
                <div className="w-full h-full pt-4 pr-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={selectedPot.history}>
                      <defs>
                        <linearGradient id="colorMoistureSmall" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorMoistureSmall)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
             </Card>
          </div>

          {/* Temperature History Teaser */}
          <div>
             <div className="flex items-center justify-between px-2 mb-2">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-amber-500" /> Temperature History
                </h3>
                <button 
                  onClick={() => openHistory('TEMPERATURE')}
                  className="text-amber-600 text-sm font-medium flex items-center gap-1"
                >
                  View <ArrowRight className="w-4 h-4" />
                </button>
             </div>
             <Card onClick={() => openHistory('TEMPERATURE')} className="!p-0 overflow-hidden cursor-pointer hover:shadow-md h-32 relative group">
                <div className="w-full h-full pt-4 pr-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={selectedPot.temperatureHistory}>
                      <defs>
                        <linearGradient id="colorTempSmall" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorTempSmall)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
             </Card>
          </div>
        </div>
      </div>
    );
  };

  const SettingsView = () => {
    if (!selectedPot) return null;
    
    // Local state for settings form before saving
    const [formData, setFormData] = useState<PotSettings>(selectedPot.settings);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [potName, setPotName] = useState(selectedPot.name);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const updateField = (key: keyof PotSettings, value: any) => {
      setFormData(prev => ({ ...prev, [key]: value }));
    };

    const handleRangeChange = (newStart: number, newEnd: number) => {
        if (formData.autoStop) {
            const updatedStop = Math.min(100, newStart + 10);
            setFormData(prev => ({
                ...prev,
                startWateringThreshold: newStart,
                stopWateringThreshold: updatedStop
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                startWateringThreshold: newStart,
                stopWateringThreshold: newEnd
            }));
        }
    };

    const handleAutoStopToggle = (checked: boolean) => {
        let newStop = formData.stopWateringThreshold;
        if (checked) {
            if (newStop <= formData.startWateringThreshold) {
                newStop = Math.min(100, formData.startWateringThreshold + 10);
            }
        }
        setFormData(prev => ({ 
            ...prev, 
            autoStop: checked, 
            stopWateringThreshold: newStop 
        }));
    };

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviewImage(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    };

    return (
      <div className="h-full flex flex-col bg-gray-50">
        <Header title="Configuration" onBack={() => setView('DETAIL')} />
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
          
          {/* Image Picker Section */}
          <div className="flex flex-col items-center justify-center">
            <div 
              className="relative group cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <img 
                src={previewImage || selectedPot.image} 
                alt="Pot Display" 
                className="w-32 h-32 rounded-3xl object-cover shadow-md border-4 border-white transition-opacity group-hover:opacity-90"
              />
              <div className="absolute inset-0 bg-black/30 rounded-3xl flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                 <Camera className="w-8 h-8 mb-1" />
                 <span className="text-xs font-bold">Change Photo</span>
              </div>
              <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-2 rounded-full shadow-lg border-2 border-white">
                <Camera className="w-4 h-4" />
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleImageSelect}
            />
            <p className="text-xs text-gray-400 mt-3 font-medium">Tap image to update</p>
          </div>

          <div className="space-y-2">
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Plant Info</h2>
              <Card>
                  <div className="mb-2">
                      <label className="text-gray-600 font-medium text-sm block mb-2">Name</label>
                      <div className="relative">
                          <input 
                              type="text" 
                              value={potName}
                              onChange={(e) => setPotName(e.target.value)}
                              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                              placeholder="e.g. Living Room Monstera"
                          />
                          <Edit2 className="w-4 h-4 text-gray-400 absolute right-4 top-3.5" />
                      </div>
                  </div>
              </Card>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Watering Rules</h2>
            <Card>
              <RangeSlider 
                label="Start Watering at - Stop Watering at"
                startValue={formData.startWateringThreshold}
                endValue={formData.stopWateringThreshold}
                min={0}
                max={100}
                unit="%"
                onChange={handleRangeChange}
                singleThumb={formData.autoStop}
              />
              <div className="w-full h-px bg-gray-100 my-4"></div>
               <Toggle 
                label="Auto-Stop Protection" 
                checked={formData.autoStop} 
                onChange={handleAutoStopToggle} 
              />
            </Card>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Device Control</h2>
            <Card>
              <Slider 
                label="Single Water Volume" 
                value={formData.singleWaterVolume} 
                min={5} 
                max={20} 
                unit="ml"
                onChange={(v) => updateField('singleWaterVolume', v)}
              />
               <div className="w-full h-px bg-gray-100 my-4"></div>
              <Toggle 
                label="LED Indicator Light" 
                checked={formData.indicatorLight} 
                onChange={(v) => updateField('indicatorLight', v)} 
              />
            </Card>
          </div>
          
           <div className="space-y-2 pt-2 pb-6">
              <button 
                onClick={() => setView('DEVICE_INFO')}
                className="w-full bg-white border border-gray-200 p-4 rounded-3xl flex items-center justify-between text-gray-700 font-medium active:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Info className="w-5 h-5 text-gray-400" />
                  <span>Device Information</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
              </button>
           </div>
        </div>

        <div className="p-4 bg-white border-t border-gray-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
             <Button onClick={() => handleSaveConfiguration(formData, previewImage || undefined, potName)} isLoading={loading}>
              Save Changes
            </Button>
        </div>
      </div>
    );
  };

  const DeviceInfoView = () => {
    if (!selectedPot) return null;

    // Calculate warranty (1 year after bind date)
    const bindDate = new Date(selectedPot.bindDate);
    const warrantyDate = new Date(bindDate);
    warrantyDate.setFullYear(warrantyDate.getFullYear() + 1);

    const InfoRow = ({ icon: Icon, label, value }: { icon: any, label: string, value: string }) => (
      <div className="flex items-center justify-between py-4 border-b border-gray-50 last:border-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center">
            <Icon className="w-4 h-4 text-gray-500" />
          </div>
          <span className="text-gray-600 font-medium">{label}</span>
        </div>
        <span className="text-gray-900 font-semibold">{value}</span>
      </div>
    );

    return (
      <div className="h-full flex flex-col bg-gray-50">
        <Header title="Device Information" onBack={() => setView('SETTINGS')} />
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div className="flex flex-col items-center py-6">
             <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                <img 
                  src={selectedPot.image} 
                  alt="Device" 
                  className="w-20 h-20 rounded-full object-cover"
                />
             </div>
             <h2 className="text-xl font-bold text-gray-900">{selectedPot.name}</h2>
             <p className="text-gray-400 text-sm mt-1">Model: SmartFlora Gen 1</p>
          </div>

          <Card className="!p-0 px-5">
            <InfoRow 
              icon={Calendar} 
              label="Activation Date" 
              value={bindDate.toLocaleDateString()} 
            />
            <InfoRow 
              icon={ShieldCheck} 
              label="Warranty Expires" 
              value={warrantyDate.toLocaleDateString()} 
            />
            <InfoRow 
              icon={Hash} 
              label="Device Code" 
              value={selectedPot.deviceSerialNumber} 
            />
            <InfoRow 
              icon={Fingerprint} 
              label="Anonymous ID" 
              value={selectedPot.anonymousId} 
            />
          </Card>

          <div className="pt-8 pb-8">
            <Button 
              variant="danger" 
              onClick={handleDeleteDevice}
              isLoading={loading}
              className="!bg-red-50 !text-red-600 !shadow-none border border-red-100 hover:!bg-red-100"
            >
              <Trash2 className="w-5 h-5" />
              Remove Device
            </Button>
            <p className="text-center text-xs text-gray-400 mt-4 leading-relaxed px-4">
              Removing this device will delete all associated data and history. 
              You will need to scan the QR code again to reconnect.
            </p>
          </div>
        </div>
      </div>
    );
  };

  const HistoryView = () => {
    if (!selectedPot) return null;

    const isMoisture = historyMode === 'MOISTURE';
    const data = isMoisture ? selectedPot.history : selectedPot.temperatureHistory;
    const color = isMoisture ? '#10b981' : '#f59e0b';
    const title = isMoisture ? 'Moisture History' : 'Temperature History';
    const unit = isMoisture ? '%' : '°C';
    const Icon = isMoisture ? Droplets : Thermometer;
    const bgClass = isMoisture ? 'bg-emerald-100' : 'bg-amber-100';
    const textClass = isMoisture ? 'text-emerald-600' : 'text-amber-600';

    const average = Math.round(data.reduce((acc, curr) => acc + curr.value, 0) / data.length);
    const maxVal = Math.max(...data.map(d => d.value));
    const minVal = Math.min(...data.map(d => d.value));

    return (
      <div className="h-full flex flex-col bg-gray-50">
        <Header title={title} onBack={() => setView('DETAIL')} />
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-8">
          <Card className="h-80 flex flex-col">
             <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                   <div className={`p-2 rounded-full ${bgClass}`}>
                      <Icon className={`w-5 h-5 ${textClass}`} />
                   </div>
                   <span className="font-bold text-gray-700">Last 24 Hours</span>
                </div>
                <div className="text-right">
                   <span className="text-xs text-gray-400 font-medium uppercase">Current</span>
                   <p className={`text-2xl font-bold ${textClass}`}>
                      {data[data.length - 1]?.value}{unit}
                   </p>
                </div>
             </div>
             
             <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorHistory" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={color} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis 
                      dataKey="timestamp" 
                      tickFormatter={(t) => new Date(t).getHours() + 'h'} 
                      tick={{fontSize: 10, fill: '#9ca3af'}} 
                      axisLine={false}
                      tickLine={false}
                      interval={Math.floor(data.length / 6)}
                    />
                    <YAxis 
                      tick={{fontSize: 10, fill: '#9ca3af'}} 
                      axisLine={false}
                      tickLine={false}
                      domain={[0, 'auto']}
                    />
                    <Tooltip 
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                      labelFormatter={(label) => new Date(label).toLocaleString()}
                      formatter={(value: number) => [`${value}${unit}`, 'Value']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke={color} 
                      strokeWidth={3} 
                      fillOpacity={1} 
                      fill="url(#colorHistory)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
             </div>
          </Card>

          <div className="grid grid-cols-3 gap-3">
             <Card className="!p-3 flex flex-col items-center justify-center text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Avg</p>
                <p className="text-lg font-bold text-gray-800">{average}{unit}</p>
             </Card>
             <Card className="!p-3 flex flex-col items-center justify-center text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Max</p>
                <p className="text-lg font-bold text-gray-800">{maxVal}{unit}</p>
             </Card>
             <Card className="!p-3 flex flex-col items-center justify-center text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Min</p>
                <p className="text-lg font-bold text-gray-800">{minVal}{unit}</p>
             </Card>
          </div>
          
          <Card className="bg-blue-50 border-blue-100">
             <div className="flex gap-3">
               <div className="mt-1">
                 <Info className="w-5 h-5 text-blue-500" />
               </div>
               <div>
                 <h4 className="font-bold text-blue-900 text-sm">Insights</h4>
                 <p className="text-sm text-blue-700/80 mt-1">
                   {isMoisture 
                     ? "Moisture levels have been stable. The plant is absorbing water efficiently during daylight hours."
                     : "Temperature fluctuations are within normal range for this species. Keep avoiding direct noon sunlight."}
                 </p>
               </div>
             </div>
          </Card>
        </div>
      </div>
    );
  };

  // --- Main Layout ---

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-gray-50 shadow-2xl relative overflow-hidden flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <Toast message={toast.message} show={toast.show} onClose={hideToast} />
      {view === 'BOOT' && <BootView />}
      {view === 'LOGIN' && <LoginView />}
      {view === 'DASHBOARD' && <DashboardView />}
      {view === 'DETAIL' && <PotDetailView />}
      {view === 'SETTINGS' && <SettingsView />}
      {view === 'DEVICE_INFO' && <DeviceInfoView />}
      {view === 'HISTORY' && <HistoryView />}
    </div>
  );
}