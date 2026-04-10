/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Calculator, 
  Info, 
  TrendingDown, 
  TrendingUp, 
  IndianRupee, 
  ChevronRight, 
  CheckCircle2,
  AlertCircle,
  ArrowRightLeft
} from 'lucide-react';
import { TaxInputs } from './types';
import { calculateOldRegimeTax, calculateNewRegimeTax, formatCurrency } from './lib/taxCalculator';

const InputField = ({ 
  label, 
  value, 
  onChange, 
  icon: Icon, 
  tooltip,
  placeholder = "0"
}: { 
  label: string; 
  value: number; 
  onChange: (val: number) => void; 
  icon: any;
  tooltip?: string;
  placeholder?: string;
}) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-2">
      <Icon size={14} className="text-emerald-500" />
      {label}
      {tooltip && (
        <div className="group relative">
          <Info size={12} className="text-slate-500 cursor-help" />
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-800 text-[10px] text-slate-200 rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 border border-slate-700">
            {tooltip}
          </div>
        </div>
      )}
    </label>
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
        <IndianRupee size={16} />
      </div>
      <input
        type="number"
        value={value || ''}
        onChange={(e) => onChange(Number(e.target.value))}
        placeholder={placeholder}
        className="w-full bg-slate-900/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all placeholder:text-slate-700"
      />
    </div>
  </div>
);

const RegimeCard = ({ 
  title, 
  data, 
  isWinner 
}: { 
  title: string; 
  data: any; 
  isWinner: boolean; 
}) => (
  <motion.div 
    layout
    className={`relative overflow-hidden rounded-2xl border transition-all duration-500 ${
      isWinner 
        ? 'bg-emerald-500/5 border-emerald-500/30 shadow-[0_0_40px_-15px_rgba(16,185,129,0.1)]' 
        : 'bg-slate-900/40 border-slate-800 shadow-xl'
    }`}
  >
    {isWinner && (
      <div className="absolute top-0 right-0 p-4">
        <motion.div 
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          className="bg-emerald-500 text-slate-950 text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow-lg shadow-emerald-500/20"
        >
          <CheckCircle2 size={10} />
          RECOMMENDED
        </motion.div>
      </div>
    )}

    <div className="p-6">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-6">{title}</h3>
      
      <div className="space-y-6">
        <div>
          <p className="text-xs text-slate-500 mb-1">Total Tax Payable</p>
          <p className={`text-3xl font-bold tracking-tight ${isWinner ? 'text-emerald-400' : 'text-slate-100'}`}>
            {formatCurrency(data.totalTax)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/50">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Taxable Income</p>
            <p className="text-sm font-semibold text-slate-200">{formatCurrency(data.taxableIncome)}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/50">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Total Deductions</p>
            <p className="text-sm font-semibold text-slate-200">{formatCurrency(data.totalDeductions + data.standardDeduction)}</p>
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-800/50">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500">Tax Before Cess</span>
            <span className="text-slate-300 font-medium">{formatCurrency(data.taxBeforeCess)}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500">Health & Education Cess (4%)</span>
            <span className="text-slate-300 font-medium">{formatCurrency(data.cess)}</span>
          </div>
          {data.rebate > 0 && (
            <div className="flex justify-between items-center text-xs text-emerald-400">
              <span>Rebate u/s 87A</span>
              <span className="font-medium">-{formatCurrency(data.rebate)}</span>
            </div>
          )}
        </div>

        <div className="pt-4">
          <p className="text-[10px] text-slate-500 uppercase font-bold mb-3">Tax Slab Breakdown</p>
          <div className="space-y-2">
            {data.slabs.map((slab: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between group">
                <div className="flex items-center gap-2">
                  <div className={`w-1 h-1 rounded-full ${slab.tax > 0 ? 'bg-emerald-500' : 'bg-slate-700'}`} />
                  <span className="text-[11px] text-slate-400">{slab.range} ({slab.rate}%)</span>
                </div>
                <span className={`text-[11px] font-mono ${slab.tax > 0 ? 'text-slate-200' : 'text-slate-600'}`}>
                  {formatCurrency(slab.tax)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

export default function App() {
  const [inputs, setInputs] = useState<TaxInputs>({
    grossSalary: 1200000,
    deduction80C: 150000,
    deduction80D: 25000,
    deduction80CCD: 0,
    section24: 0,
    hraExemption: 0,
    otherDeductions: 0,
  });

  const oldRegime = useMemo(() => calculateOldRegimeTax(inputs), [inputs]);
  const newRegime = useMemo(() => calculateNewRegimeTax(inputs), [inputs]);

  const diff = Math.abs(oldRegime.totalTax - newRegime.totalTax);
  const betterRegime = oldRegime.totalTax < newRegime.totalTax ? 'Old' : 'New';

  const updateInput = (key: keyof TaxInputs, value: number) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-emerald-500/30 font-sans">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-emerald-500/5 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-blue-500/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-12">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="space-y-2">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 text-emerald-500"
            >
              <Calculator size={24} />
              <span className="text-xs font-bold uppercase tracking-[0.3em]">TaxWise India</span>
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-bold tracking-tight text-white"
            >
              Tax Regime Comparison <span className="text-slate-500 font-light">FY 2025-26</span>
            </motion.h1>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl flex items-center gap-6"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                <TrendingDown size={20} />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold">Recommended</p>
                <p className="text-lg font-bold text-white">{betterRegime} Regime</p>
              </div>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold">Annual Savings</p>
              <p className="text-lg font-bold text-emerald-400">{formatCurrency(diff)}</p>
            </div>
          </motion.div>
        </header>

        <main className="grid lg:grid-cols-[1fr_2fr] gap-12">
          {/* Inputs Section */}
          <section className="space-y-8">
            <div className="space-y-6">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                <ChevronRight size={14} className="text-emerald-500" />
                Income Details
              </h2>
              <InputField 
                label="Annual Gross Salary" 
                value={inputs.grossSalary} 
                onChange={(v) => updateInput('grossSalary', v)}
                icon={TrendingUp}
                tooltip="Your total annual income before any deductions"
              />
            </div>

            <div className="space-y-6 pt-6 border-t border-slate-900">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                <ChevronRight size={14} className="text-emerald-500" />
                Deductions (Old Regime)
              </h2>
              <div className="grid gap-5">
                <InputField 
                  label="Section 80C" 
                  value={inputs.deduction80C} 
                  onChange={(v) => updateInput('deduction80C', v)}
                  icon={CheckCircle2}
                  tooltip="Investments like PPF, ELSS, LIC, EPF (Max ₹1.5L)"
                />
                <InputField 
                  label="Section 80D" 
                  value={inputs.deduction80D} 
                  onChange={(v) => updateInput('deduction80D', v)}
                  icon={CheckCircle2}
                  tooltip="Medical insurance premiums for self and family"
                />
                <InputField 
                  label="NPS (80CCD 1B)" 
                  value={inputs.deduction80CCD} 
                  onChange={(v) => updateInput('deduction80CCD', v)}
                  icon={CheckCircle2}
                  tooltip="Additional voluntary NPS contribution (Max ₹50k)"
                />
                <InputField 
                  label="Home Loan Interest (S24)" 
                  value={inputs.section24} 
                  onChange={(v) => updateInput('section24', v)}
                  icon={CheckCircle2}
                  tooltip="Interest paid on home loan for self-occupied property"
                />
                <InputField 
                  label="HRA Exemption" 
                  value={inputs.hraExemption} 
                  onChange={(v) => updateInput('hraExemption', v)}
                  icon={CheckCircle2}
                  tooltip="House Rent Allowance exemption as calculated"
                />
                <InputField 
                  label="Other Deductions" 
                  value={inputs.otherDeductions} 
                  onChange={(v) => updateInput('otherDeductions', v)}
                  icon={CheckCircle2}
                  tooltip="Any other applicable deductions (LTA, 80G, etc.)"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 flex gap-3">
              <AlertCircle size={18} className="text-blue-400 shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed text-blue-300/80">
                Standard deduction of <span className="text-blue-300 font-bold">₹75,000</span> for New Regime and <span className="text-blue-300 font-bold">₹50,000</span> for Old Regime is automatically applied.
              </p>
            </div>
          </section>

          {/* Comparison Section */}
          <section className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              <RegimeCard 
                title="Old Tax Regime" 
                data={oldRegime} 
                isWinner={betterRegime === 'Old'} 
              />
              <RegimeCard 
                title="New Tax Regime" 
                data={newRegime} 
                isWinner={betterRegime === 'New'} 
              />
            </div>

            {/* Comparison Summary */}
            <motion.div 
              layout
              className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <ArrowRightLeft size={120} />
              </div>
              
              <div className="relative z-10">
                <h3 className="text-lg font-bold text-white mb-6">Comparison Summary</h3>
                <div className="grid md:grid-cols-3 gap-8">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Old Regime Tax</p>
                    <p className="text-xl font-bold text-slate-200">{formatCurrency(oldRegime.totalTax)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">New Regime Tax</p>
                    <p className="text-xl font-bold text-slate-200">{formatCurrency(newRegime.totalTax)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Net Difference</p>
                    <p className={`text-xl font-bold ${diff === 0 ? 'text-slate-400' : 'text-emerald-400'}`}>
                      {formatCurrency(diff)}
                    </p>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-slate-800/50">
                  <p className="text-sm text-slate-400 leading-relaxed">
                    By choosing the <span className="text-emerald-400 font-bold">{betterRegime} Regime</span>, 
                    you save <span className="text-emerald-400 font-bold">{formatCurrency(diff)}</span> per year. 
                    {betterRegime === 'New' 
                      ? " The New Regime is generally more beneficial for those with fewer investments and higher income due to lower tax rates and a higher standard deduction."
                      : " The Old Regime remains beneficial if you have significant investments under 80C, 80D, and home loan interest."}
                  </p>
                </div>
              </div>
            </motion.div>
          </section>
        </main>

        <footer className="mt-20 pt-8 border-t border-slate-900 text-center">
          <p className="text-xs text-slate-600">
            Calculations based on Budget 2024-25 updates for FY 2025-26. 
            This is a tool for estimation purposes. Please consult a tax professional for official filing.
          </p>
        </footer>
      </div>
    </div>
  );
}
