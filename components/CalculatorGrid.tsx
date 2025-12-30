
import React from 'react';
import { Delete, RotateCcw, Equal, ChevronRight, Activity, Zap, Cpu } from 'lucide-react';

interface CalculatorGridProps {
  onInput: (val: string) => void;
  onClear: () => void;
  onDelete: () => void;
  onCalculate: () => void;
  theme?: 'light' | 'dark';
}

export const CalculatorGrid: React.FC<CalculatorGridProps> = ({ 
  onInput, onClear, onDelete, onCalculate, theme = 'dark'
}) => {
  const clusters = [
    {
      name: 'Transcendental',
      icon: <Zap className="w-3 h-3" />,
      btns: [
        { label: 'SIN', value: 'sin(', type: 'func' },
        { label: 'COS', value: 'cos(', type: 'func' },
        { label: 'TAN', value: 'tan(', type: 'func' },
        { label: 'LOG', value: 'log(', type: 'func' },
        { label: 'LN', value: 'ln(', type: 'func' },
        { label: 'SQRT', value: 'sqrt(', type: 'func' },
      ]
    },
    {
      name: 'Arithmetic Core',
      icon: <Activity className="w-3 h-3" />,
      btns: [
        { label: '7', value: '7', type: 'num' },
        { label: '8', value: '8', type: 'num' },
        { label: '9', value: '9', type: 'num' },
        { label: '÷', value: '/', type: 'op' },
        { label: '4', value: '4', type: 'num' },
        { label: '5', value: '5', type: 'num' },
        { label: '6', value: '6', type: 'num' },
        { label: '×', value: '*', type: 'op' },
        { label: '1', value: '1', type: 'num' },
        { label: '2', value: '2', type: 'num' },
        { label: '3', value: '3', type: 'num' },
        { label: '-', value: '-', type: 'op' },
        { label: '0', value: '0', type: 'num' },
        { label: '.', value: '.', type: 'num' },
        { label: '+', value: '+', type: 'op' },
      ]
    },
    {
      name: 'Utility',
      icon: <Cpu className="w-3 h-3" />,
      btns: [
        { label: '(', value: '(', type: 'op' },
        { label: ')', value: ')', type: 'op' },
        { label: 'π', value: 'pi', type: 'const' },
        { label: 'E', value: 'e', type: 'const' },
        { label: '^', value: '^', type: 'op' },
        { label: '!', value: '!', type: 'func' },
        { label: '%', value: '%', type: 'op' },
      ]
    }
  ];

  const getBtnClass = (type: string) => {
    const base = "transition-all duration-200 active:scale-95 flex items-center justify-center font-bold text-[9px] sm:text-[10px] tracking-widest uppercase border h-9 sm:h-11 rounded-lg";
    
    if (theme === 'light') {
      switch(type) {
        case 'num': return `${base} bg-white border-slate-200 text-slate-700 hover:bg-blue-50 hover:border-blue-200 shadow-sm`;
        case 'op': return `${base} bg-blue-50 border-blue-100 text-blue-600 hover:bg-blue-100`;
        case 'func': return `${base} bg-slate-50 border-slate-100 text-slate-500 hover:text-blue-600`;
        case 'const': return `${base} bg-slate-100 border-transparent text-slate-400 italic`;
        case 'action': return `${base} bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-200 hover:bg-blue-700`;
        default: return base;
      }
    } else {
      switch(type) {
        case 'num': return `${base} bg-white/5 border-white/10 text-white hover:bg-cyan-500/10 hover:border-cyan-500/30`;
        case 'op': return `${base} bg-cyan-500/10 border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20`;
        case 'func': return `${base} bg-white/5 border-white/5 text-slate-400 hover:text-cyan-400`;
        case 'const': return `${base} bg-white/5 border-white/5 text-slate-500 italic`;
        case 'action': return `${base} bg-cyan-500 text-black border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:bg-cyan-400`;
        default: return base;
      }
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:gap-4 w-full animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col lg:flex-row gap-3 sm:gap-4">
        {/* Scientific & Utility Clusters */}
        <div className="flex flex-col sm:grid sm:grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 flex-grow">
          {clusters.map((cluster, idx) => (
            <div key={idx} className={`p-3 rounded-2xl border ${theme === 'light' ? 'bg-slate-50/50 border-slate-100' : 'bg-black/20 border-white/5'} ${cluster.name === 'Arithmetic Core' ? 'sm:col-span-2' : ''}`}>
              <div className="flex items-center gap-2 mb-2 opacity-50">
                {cluster.icon}
                <span className="text-[7px] font-bold uppercase tracking-[0.3em] font-space">{cluster.name}</span>
              </div>
              <div className={`grid gap-1.5 ${cluster.name === 'Arithmetic Core' ? 'grid-cols-4' : 'grid-cols-3 sm:grid-cols-4'}`}>
                {cluster.btns.map((btn, i) => (
                  <button key={i} onClick={() => onInput(btn.value)} className={getBtnClass(btn.type)}>
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Action Strip - Compact and Responsive */}
        <div className="flex flex-row lg:flex-col gap-2 w-full lg:w-20 shrink-0">
          <button 
            onClick={onClear} 
            className={`flex-1 lg:h-16 rounded-2xl font-bold transition-all active:scale-95 flex flex-col items-center justify-center border gap-1
              ${theme === 'light' ? 'bg-rose-50 border-rose-100 text-rose-600' : 'bg-rose-500/10 text-rose-500 border-rose-500/20 hover:bg-rose-500/20'}`}
          >
            <RotateCcw className="w-4 h-4" />
            <span className="text-[7px] uppercase tracking-widest font-space">Clr</span>
          </button>
          
          <button 
            onClick={onDelete} 
            className={`flex-1 lg:h-16 rounded-2xl font-bold transition-all active:scale-95 flex flex-col items-center justify-center border gap-1
              ${theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-400' : 'bg-white/5 text-slate-500 border-white/10 hover:text-slate-300'}`}
          >
            <Delete className="w-4 h-4" />
            <span className="text-[7px] uppercase tracking-widest font-space">Del</span>
          </button>

          <button 
            onClick={onCalculate} 
            className={`flex-[1.5] h-12 lg:h-24 rounded-2xl font-bold transition-all active:scale-95 flex flex-col items-center justify-center border gap-1 shadow-xl
              ${theme === 'light' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-cyan-500 border-cyan-400 text-black shadow-cyan-500/20 hover:bg-cyan-400'}`}
          >
            <Equal className="w-5 h-5" />
            <span className="text-[7px] uppercase tracking-[0.2em] font-space font-bold">EXE</span>
          </button>
        </div>
      </div>
    </div>
  );
};
