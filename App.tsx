
import React, { useState, useEffect, useRef } from 'react';
import { 
  Calculator, 
  MessageSquare, 
  History as HistoryIcon, 
  Camera as CameraIcon, 
  Send, 
  Trash2,
  BrainCircuit,
  Settings,
  HelpCircle,
  Cpu,
  Sparkles,
  ArrowRight,
  Menu,
  X as CloseIcon,
  ShieldCheck,
  Zap,
  Activity,
  ChevronRight,
  Sun,
  Moon,
  Terminal,
  Layers,
  BarChart3,
  Dna
} from 'lucide-react';
import { AppMode, ChatMessage, CalculationHistory } from './types';
import { geminiService } from './services/geminiService';
import { CalculatorGrid } from './components/CalculatorGrid';
import { CameraModal } from './components/CameraModal';
import { MathRenderer } from './components/MathRenderer';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.ASSISTANT);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('visioncalc-theme');
    return (saved as 'light' | 'dark') || 'dark';
  });
  const [calcInput, setCalcInput] = useState('');
  const [calcResult, setCalcResult] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [history, setHistory] = useState<CalculationHistory[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.className = `tech-grid antialiased ${theme}-theme`;
    localStorage.setItem('visioncalc-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: 'SYSTEM READY: **VisionCalc v3.0** initialised.\n\nNeural processing engine active. I am capable of resolving multi-variate calculus, symbolic logic, and complex arithmetic through text or visual data streams. \n\nHow shall we compute today?',
          timestamp: Date.now()
        }
      ]);
    }
  }, [messages.length]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const handleSendMessage = async (text: string, image?: string) => {
    if (!text.trim() && !image) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      image,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    const response = await geminiService.solveMath(text || "Solve the mathematical structures detected in this frame.", image);
    
    const assistantMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, assistantMsg]);
    setIsLoading(false);
  };

  const handleCalcInput = (val: string) => {
    setCalcInput(prev => prev + val);
    setCalcResult(null);
  };

  const handleCalcClear = () => {
    setCalcInput('');
    setCalcResult(null);
  };

  const handleCalcDelete = () => {
    setCalcInput(prev => prev.slice(0, -1));
    setCalcResult(null);
  };

  const handleCalculate = async () => {
    if (!calcInput.trim()) return;
    
    setIsLoading(true);
    const result = await geminiService.solveMath(`Evaluate this mathematical expression and provide ONLY the final numerical or simplified symbolic answer: ${calcInput}`);
    setCalcResult(result);
    setIsLoading(false);

    const newHistory: CalculationHistory = {
      id: Date.now().toString(),
      expression: calcInput,
      result: result,
      timestamp: Date.now()
    };
    setHistory(prev => [newHistory, ...prev]);
  };

  const NavItem = ({ modeType, icon: Icon, label }: { modeType: AppMode, icon: any, label: string }) => (
    <button 
      onClick={() => {
        setMode(modeType);
        setIsSidebarOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group relative overflow-hidden ${
        mode === modeType 
          ? 'bg-blue-500/10 text-blue-500 dark:text-cyan-400 dark:bg-cyan-500/10 border border-blue-500/30 dark:border-cyan-500/30 shadow-[0_0_10px_rgba(59,130,246,0.1)] dark:shadow-[0_0_10px_rgba(6,182,212,0.1)]' 
          : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-black/5 dark:hover:bg-white/5 border border-transparent'
      }`}
    >
      {mode === modeType && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-2/3 bg-blue-500 dark:bg-cyan-400 rounded-r-full glow-cyan"></div>
      )}
      <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${mode === modeType ? 'text-blue-500 dark:text-cyan-400' : 'text-slate-400 dark:text-slate-600'}`} />
      <span className="font-space font-bold text-sm tracking-wide uppercase">{label}</span>
      {mode === modeType && <div className="ml-auto w-1 h-1 bg-blue-500 dark:bg-cyan-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.5)]"></div>}
    </button>
  );

  return (
    <div className={`flex h-screen overflow-hidden ${theme === 'light' ? 'bg-[#f8fafc]' : 'bg-[#05070a]'}`}>
      {/* Sidebar - HUD Panel */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 transition-all duration-500 ease-in-out lg:relative lg:translate-x-0
        ${theme === 'light' ? 'bg-white border-r border-slate-200 shadow-xl' : 'bg-[#0c0f14] border-r border-white/5'}
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 dark:bg-cyan-500/5 blur-3xl pointer-events-none"></div>

          {/* Logo Section */}
          <div className="flex items-center gap-4 mb-12 px-2">
            <div className="relative">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-lg transition-all duration-500
                ${theme === 'light' ? 'bg-blue-500/10 border-blue-500/20' : 'bg-cyan-500/10 border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.1)]'}`}>
                <Cpu className={`w-7 h-7 ${theme === 'light' ? 'text-blue-600' : 'text-cyan-400'}`} />
              </div>
              <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 rounded-full shadow-lg
                ${theme === 'light' ? 'bg-emerald-500 border-white shadow-emerald-200' : 'bg-emerald-500 border-[#0c0f14] shadow-emerald-500/30'}`}></div>
            </div>
            <div>
              <h1 className={`font-space font-bold text-xl tracking-tight leading-none ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>VisionCalc</h1>
              <div className="flex items-center gap-2 mt-1">
                <div className={`px-1.5 py-0.5 rounded border ${theme === 'light' ? 'bg-blue-50 border-blue-100' : 'bg-cyan-500/20 border-cyan-500/30'}`}>
                  <span className={`text-[9px] font-bold uppercase tracking-widest ${theme === 'light' ? 'text-blue-600' : 'text-cyan-400'}`}>v3.0 PRO</span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-grow space-y-3">
            <div className="flex items-center gap-2 px-4 mb-4">
              <Activity className={`w-3 h-3 ${theme === 'light' ? 'text-slate-400' : 'text-slate-600'}`} />
              <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Modules</p>
            </div>
            <NavItem modeType={AppMode.ASSISTANT} icon={MessageSquare} label="AI Logic Core" />
            <NavItem modeType={AppMode.CALCULATOR} icon={Terminal} label="Scientific HUD" />
            <NavItem modeType={AppMode.HISTORY} icon={HistoryIcon} label="Data Archives" />
          </nav>

          {/* Bottom Sidebar Info */}
          <div className="mt-auto pt-6 border-t border-slate-100 dark:border-white/5 space-y-2">
            <button 
              onClick={toggleTheme}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border border-transparent 
              ${theme === 'light' ? 'text-slate-600 hover:bg-blue-50 hover:text-blue-600' : 'text-slate-500 hover:text-white hover:bg-white/5 hover:border-white/5'}`}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span className="text-xs font-bold uppercase tracking-widest">{theme === 'light' ? 'Switch Dark' : 'Switch Light'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col h-full relative overflow-hidden">
        {/* Top Information Bar */}
        <header className={`backdrop-blur-md border-b px-8 py-3 flex items-center justify-between z-30 transition-colors duration-500
          ${theme === 'light' ? 'bg-white/80 border-slate-200 shadow-sm' : 'bg-slate-900/40 border-white/5'}`}>
          <div className="flex items-center gap-6">
            <button onClick={() => setIsSidebarOpen(true)} className={`lg:hidden p-2 ${theme === 'light' ? 'text-blue-600' : 'text-cyan-400'}`}>
              <Menu className="w-6 h-6" />
            </button>
            <div className="hidden lg:flex items-center gap-4">
               <div className="flex flex-col">
                  <h2 className={`text-lg font-space font-bold tracking-wide uppercase ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    {mode === AppMode.ASSISTANT && 'Neural Assistant'}
                    {mode === AppMode.CALCULATOR && 'Command HUD'}
                    {mode === AppMode.HISTORY && 'Memory Buffer'}
                  </h2>
               </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className={`hidden sm:flex items-center gap-3 px-4 py-1 glass-panel rounded-full border shadow-sm transition-all
              ${theme === 'light' ? 'border-blue-100 bg-blue-50/50' : 'border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]'}`}>
               <ShieldCheck className={`w-3 h-3 ${theme === 'light' ? 'text-blue-500' : 'text-emerald-400'}`} />
               <span className={`text-[9px] font-bold uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Quantum Link Secure</span>
            </div>
          </div>
        </header>

        {/* Content Scroll Area */}
        <main className="flex-grow overflow-y-auto relative p-3 sm:p-4 lg:p-6">
          <div className="max-w-6xl mx-auto w-full h-full">
            {mode === AppMode.ASSISTANT && (
              <div className="max-w-4xl mx-auto flex flex-col space-y-10 pb-36">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`group relative flex flex-col ${msg.role === 'user' ? 'items-end text-right' : 'items-start'} max-w-[85%] sm:max-w-[80%]`}>
                      <div className={`
                        rounded-2xl p-6 shadow-xl transition-all duration-300 border
                        ${msg.role === 'user' 
                          ? (theme === 'light' 
                              ? 'bg-blue-600 text-white border-blue-500 shadow-blue-100' 
                              : 'bg-cyan-600/10 text-cyan-100 border-cyan-500/30')
                          : (theme === 'light'
                              ? 'bg-white border-slate-200 text-slate-800'
                              : 'bg-white/5 border-white/10 text-slate-300')}
                      `}>
                        {msg.image && (
                          <div className={`relative mb-6 rounded-xl overflow-hidden border transition-colors scan-line
                            ${theme === 'light' ? 'border-slate-100 group-hover:border-blue-200' : 'border-white/10 group-hover:border-cyan-500/40'}`}>
                             <img src={msg.image} alt="Stream data" className="w-full object-contain max-h-[500px]" />
                          </div>
                        )}
                        <div className="leading-relaxed">
                          {msg.role === 'assistant' ? (
                            <MathRenderer content={msg.content} theme={theme} />
                          ) : (
                            <p className={`whitespace-pre-wrap font-mono text-sm tracking-tight ${theme === 'light' ? 'text-white' : 'glow-text-cyan'}`}>{msg.content}</p>
                          )}
                        </div>
                      </div>
                      <div className={`flex items-center gap-3 mt-3 px-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`h-px w-8 ${theme === 'light' ? 'bg-slate-200' : 'bg-white/10'}`}></div>
                        <span className={`text-[9px] font-bold uppercase tracking-widest ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex justify-start animate-in fade-in slide-in-from-left-2 duration-300">
                    <div className={`glass-panel rounded-2xl p-6 flex items-center gap-5 border shadow-sm transition-all
                      ${theme === 'light' ? 'border-blue-100 bg-white shadow-blue-50' : 'border-cyan-500/20'}`}>
                      <Activity className={`w-5 h-5 animate-pulse ${theme === 'light' ? 'text-blue-600' : 'text-cyan-400'}`} />
                      <div className="flex flex-col gap-1">
                        <p className={`text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-blue-600' : 'text-cyan-400'}`}>Processing Equation</p>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            )}

            {mode === AppMode.CALCULATOR && (
              <div className="flex flex-col items-center gap-6 h-full animate-in zoom-in-95 fade-in duration-500 pb-12">
                {/* Calculator Core - Compact fit for the viewport */}
                <div className="w-full max-w-2xl flex flex-col gap-4">
                  <div className={`glass-panel p-4 sm:p-6 rounded-[2rem] border relative shadow-2xl transition-all overflow-hidden flex flex-col gap-4 sm:gap-6
                    ${theme === 'light' ? 'bg-white/90 border-slate-200' : 'bg-black/40 border-white/5'}`}>
                    
                    {/* HUD Projection Display - Adjusted Height */}
                    <div className={`border p-4 sm:p-6 rounded-3xl flex flex-col justify-end items-end relative overflow-hidden group shadow-inner transition-all duration-500 min-h-[120px] sm:min-h-[160px]
                      ${theme === 'light' ? 'bg-slate-50/50 border-slate-100' : 'bg-black/60 border-white/10'}`}>
                      
                      {/* Corners */}
                      <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-cyan-500/30"></div>
                      <div className="absolute bottom-3 right-3 w-4 h-4 border-b border-r border-cyan-500/30"></div>

                      <div className="absolute top-0 left-0 px-3 py-1.5 border-r border-b border-cyan-500/20 rounded-br-xl">
                        <span className={`text-[7px] font-bold uppercase tracking-[0.4em] ${theme === 'light' ? 'text-blue-500' : 'text-cyan-400'}`}>Neural Projection</span>
                      </div>

                      {/* Scratchpad Text Area */}
                      <textarea 
                        value={calcInput}
                        onChange={(e) => {
                          setCalcInput(e.target.value);
                          setCalcResult(null);
                        }}
                        placeholder="ENTER EXPRESSION..."
                        rows={2}
                        className={`w-full bg-transparent outline-none font-mono text-lg sm:text-xl text-right resize-none placeholder:text-slate-600/30 overflow-hidden
                          ${theme === 'light' ? 'text-slate-500' : 'text-cyan-100'}`}
                      />
                      
                      <div className={`w-full h-px my-3 sm:my-4 ${theme === 'light' ? 'bg-slate-200' : 'bg-white/5'}`}></div>

                      <div className={`text-3xl sm:text-5xl font-mono font-bold tracking-tighter w-full text-right transition-all duration-500
                        ${theme === 'light' ? 'text-blue-700' : 'text-cyan-400 glow-text-cyan'}`}>
                        {isLoading ? (
                          <div className="flex items-center justify-end gap-3">
                             <div className="w-8 h-1 bg-cyan-500/20 rounded-full overflow-hidden">
                                <div className="h-full bg-cyan-400 w-1/2 animate-[shimmer_1s_infinite]"></div>
                             </div>
                             <span className="animate-pulse opacity-50 text-xl">...</span>
                          </div>
                        ) : calcResult ? (
                          <MathRenderer content={calcResult} theme={theme} inline />
                        ) : (
                          <span className={theme === 'light' ? 'text-slate-200' : 'text-white/5'}>0.00</span>
                        )}
                      </div>
                    </div>

                    {/* Scientific Interface Grid */}
                    <CalculatorGrid 
                      onInput={handleCalcInput}
                      onClear={handleCalcClear}
                      onDelete={handleCalcDelete}
                      onCalculate={handleCalculate}
                      theme={theme}
                    />
                  </div>
                </div>

                {/* Technical Telemetry Overlay - Visible on scroll */}
                <div className="w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-4 pb-12">
                  <div className={`glass-panel p-5 rounded-3xl border ${theme === 'light' ? 'bg-white border-slate-100 shadow-sm' : 'bg-white/5 border-white/10'}`}>
                    <div className="flex items-center gap-2 mb-4">
                       <BarChart3 className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-blue-500' : 'text-cyan-400'}`} />
                       <h4 className="text-[9px] font-bold uppercase tracking-widest font-space opacity-70">Metric Clusters</h4>
                    </div>
                    
                    <div className="space-y-3">
                      {[
                        { label: 'Neural Accuracy', value: '99.9%', icon: <ShieldCheck className="w-3 h-3" /> },
                        { label: 'Compute Cycles', value: isLoading ? '32k' : 'Idle', icon: <Cpu className="w-3 h-3" /> },
                        { label: 'Logic Entropy', value: 'Low', icon: <Dna className="w-3 h-3" /> },
                      ].map((stat, i) => (
                        <div key={i} className="flex justify-between items-center border-b border-slate-100 dark:border-white/5 pb-1.5">
                          <div className="flex items-center gap-2">
                             <span className="opacity-40">{stat.icon}</span>
                             <span className="text-[8px] font-bold uppercase tracking-tighter text-slate-500">{stat.label}</span>
                          </div>
                          <span className={`text-[9px] font-mono font-bold ${theme === 'light' ? 'text-blue-600' : 'text-cyan-400'}`}>{stat.value}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6">
                       <div className="h-1.5 w-full bg-slate-200 dark:bg-black/20 rounded-full overflow-hidden">
                          <div className={`h-full ${theme === 'light' ? 'bg-blue-500' : 'bg-cyan-500'} transition-all duration-1000`} style={{ width: isLoading ? '80%' : '15%' }}></div>
                       </div>
                    </div>
                  </div>

                  <div className={`glass-panel p-5 rounded-3xl border flex flex-col ${theme === 'light' ? 'bg-slate-100/50 border-slate-100' : 'bg-black/20 border-white/5'}`}>
                    <div className="flex items-center gap-2 mb-3">
                       <Layers className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-blue-500' : 'text-cyan-400'}`} />
                       <h4 className="text-[9px] font-bold uppercase tracking-widest font-space opacity-70">Instruction Set</h4>
                    </div>
                    <p className="text-[9px] leading-relaxed text-slate-500 font-medium flex-grow">
                      Direct terminal input is optimized for tensors. Use the scientific grid for rapid constant mapping and trigonometric resolution.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                       <div className="px-1.5 py-0.5 bg-cyan-500/10 border border-cyan-500/20 rounded text-[7px] text-cyan-400 font-bold uppercase">Scientific</div>
                       <div className="px-1.5 py-0.5 bg-blue-500/10 border border-blue-500/20 rounded text-[7px] text-blue-400 font-bold uppercase">Symbolic</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {mode === AppMode.HISTORY && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500 max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-12">
                   <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all duration-500
                        ${theme === 'light' ? 'bg-white border-slate-200 shadow-sm' : 'bg-white/5 border-white/10'}`}>
                         <HistoryIcon className={`w-7 h-7 ${theme === 'light' ? 'text-blue-600' : 'text-cyan-400'}`} />
                      </div>
                      <div>
                        <h3 className={`text-2xl font-space font-bold uppercase tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Data Buffer</h3>
                        <p className={`text-xs font-bold uppercase tracking-widest mt-1 ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Retrieved calculation clusters</p>
                      </div>
                   </div>
                   <button 
                    onClick={() => setHistory([])}
                    className={`p-3 transition-all flex items-center gap-2 font-bold text-[10px] uppercase tracking-[0.2em] border rounded-xl
                    ${theme === 'light' ? 'text-rose-600 bg-rose-50 border-rose-100 hover:bg-rose-100' : 'text-rose-500 bg-rose-500/10 border-rose-500/20 hover:bg-rose-500/20'}`}
                  >
                    <Trash2 className="w-4 h-4" /> 
                    Purge All
                  </button>
                </div>
                
                <div className="grid grid-cols-1 gap-6 pb-20">
                  {history.length === 0 ? (
                    <div className={`glass-panel p-20 rounded-3xl border border-dashed flex flex-col items-center justify-center text-center
                      ${theme === 'light' ? 'bg-white/50 border-slate-200' : 'border-white/10'}`}>
                       <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${theme === 'light' ? 'bg-slate-100' : 'bg-white/5'}`}>
                         <Activity className="w-8 h-8 text-slate-300" />
                       </div>
                       <p className="text-slate-400 font-mono text-sm tracking-widest uppercase">Buffer Empty</p>
                    </div>
                  ) : (
                    history.map((item) => (
                      <div key={item.id} className={`glass-panel p-8 rounded-3xl transition-all group relative overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1
                        ${theme === 'light' ? 'bg-white border-slate-200 hover:border-blue-300' : 'hover:border-cyan-500/30'}`}>
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-100 transition-opacity">
                          <ChevronRight className={`w-5 h-5 ${theme === 'light' ? 'text-blue-500' : 'text-cyan-400'}`} />
                        </div>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                          <div className="flex-grow">
                            <div className="flex items-center gap-4 mb-3">
                               <div className={`h-1.5 w-1.5 rounded-full ${theme === 'light' ? 'bg-blue-500' : 'bg-cyan-400 glow-cyan'}`}></div>
                               <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>{new Date(item.timestamp).toLocaleString()}</span>
                            </div>
                            <div className={`font-mono text-2xl tracking-tight font-medium ${theme === 'light' ? 'text-slate-900' : 'text-slate-300'}`}>{item.expression}</div>
                          </div>
                          <div className="flex items-center gap-6">
                             <div className={`h-12 w-px hidden md:block ${theme === 'light' ? 'bg-slate-100' : 'bg-white/5'}`}></div>
                             <div className={`font-mono font-bold text-3xl md:text-4xl ${theme === 'light' ? 'text-blue-600' : 'text-cyan-400 glow-text-cyan'}`}>
                                <MathRenderer content={item.result} theme={theme} inline />
                             </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Console Input (Assistant Mode Only) */}
        {mode === AppMode.ASSISTANT && (
          <div className="absolute bottom-8 left-0 right-0 px-8 z-40 pointer-events-none">
            <div className="max-w-3xl mx-auto w-full pointer-events-auto">
              <div className={`backdrop-blur-2xl p-2 rounded-[2rem] shadow-2xl border flex items-center gap-2 ring-1 ring-white/5 transition-all duration-500
                ${theme === 'light' ? 'bg-white/90 border-slate-200 shadow-slate-200/50' : 'bg-[#12161d]/80 border-white/10 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)]'}`}>
                <button 
                  onClick={() => setShowCamera(true)}
                  className={`group relative p-4 rounded-2xl transition-all active:scale-95 border
                    ${theme === 'light' 
                      ? 'bg-blue-500/10 text-blue-600 border-blue-500/20 hover:bg-blue-500/20' 
                      : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 hover:border-cyan-500/50'}`}
                >
                  <CameraIcon className="w-6 h-6 relative z-10 group-hover:scale-110 transition-transform" />
                  <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl
                    ${theme === 'light' ? 'bg-blue-500/5' : 'bg-cyan-400/5'}`}></div>
                </button>
                <div className="flex-grow relative">
                  <input 
                    type="text" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputText)}
                    placeholder="ENTER QUERY DATA..."
                    className={`w-full bg-transparent outline-none px-4 font-mono text-lg tracking-tight
                      ${theme === 'light' ? 'text-slate-900 placeholder:text-slate-400' : 'text-white placeholder:text-slate-600'}`}
                  />
                </div>
                <button 
                  onClick={() => handleSendMessage(inputText)}
                  disabled={!inputText.trim() || isLoading}
                  className={`group p-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center shadow-lg
                    ${inputText.trim() && !isLoading 
                      ? (theme === 'light' ? 'bg-blue-600 text-white shadow-blue-500/40' : 'bg-cyan-500 text-black shadow-cyan-500/40')
                      : (theme === 'light' ? 'bg-slate-100 text-slate-300' : 'bg-white/5 text-slate-700 cursor-not-allowed')
                    }`}
                >
                  <Send className={`w-6 h-6 ${inputText.trim() && !isLoading ? 'group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showCamera && (
        <CameraModal 
          onCapture={(image) => handleSendMessage('', image)}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
};

export default App;
