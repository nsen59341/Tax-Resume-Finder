import { TaxBreakdown, TaxInputs } from '../types';

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const calculateOldRegimeTax = (inputs: TaxInputs): TaxBreakdown => {
  const standardDeduction = 50000;
  const totalDeductions = Math.min(150000, inputs.deduction80C) + 
                          Math.min(50000, inputs.deduction80D) + 
                          Math.min(50000, inputs.deduction80CCD) + 
                          inputs.section24 + 
                          inputs.hraExemption + 
                          inputs.otherDeductions;

  const taxableIncome = Math.max(0, inputs.grossSalary - standardDeduction - totalDeductions);
  
  let tax = 0;
  const slabs = [];

  // 0 - 2.5L: 0%
  const slab1 = Math.min(250000, taxableIncome);
  slabs.push({ range: '0 - 2.5L', rate: 0, tax: 0 });

  // 2.5L - 5L: 5%
  if (taxableIncome > 250000) {
    const slabAmount = Math.min(250000, taxableIncome - 250000);
    const slabTax = slabAmount * 0.05;
    tax += slabTax;
    slabs.push({ range: '2.5L - 5L', rate: 5, tax: slabTax });
  }

  // 5L - 10L: 20%
  if (taxableIncome > 500000) {
    const slabAmount = Math.min(500000, taxableIncome - 500000);
    const slabTax = slabAmount * 0.20;
    tax += slabTax;
    slabs.push({ range: '5L - 10L', rate: 20, tax: slabTax });
  }

  // > 10L: 30%
  if (taxableIncome > 1000000) {
    const slabAmount = taxableIncome - 1000000;
    const slabTax = slabAmount * 0.30;
    tax += slabTax;
    slabs.push({ range: '> 10L', rate: 30, tax: slabTax });
  }

  let rebate = 0;
  if (taxableIncome <= 500000) {
    rebate = tax;
    tax = 0;
  }

  const cess = tax * 0.04;
  const totalTax = tax + cess;

  return {
    regime: 'old',
    grossSalary: inputs.grossSalary,
    standardDeduction,
    totalDeductions,
    taxableIncome,
    taxBeforeCess: tax,
    rebate,
    cess,
    totalTax,
    slabs
  };
};

export const calculateNewRegimeTax = (inputs: TaxInputs): TaxBreakdown => {
  const standardDeduction = 75000;
  // New regime generally doesn't allow most deductions
  const totalDeductions = 0; 

  const taxableIncome = Math.max(0, inputs.grossSalary - standardDeduction);
  
  let tax = 0;
  const slabs = [];

  // 0 - 3L: 0%
  slabs.push({ range: '0 - 3L', rate: 0, tax: 0 });

  // 3L - 7L: 5%
  if (taxableIncome > 300000) {
    const slabAmount = Math.min(400000, taxableIncome - 300000);
    const slabTax = slabAmount * 0.05;
    tax += slabTax;
    slabs.push({ range: '3L - 7L', rate: 5, tax: slabTax });
  }

  // 7L - 10L: 10%
  if (taxableIncome > 700000) {
    const slabAmount = Math.min(300000, taxableIncome - 700000);
    const slabTax = slabAmount * 0.10;
    tax += slabTax;
    slabs.push({ range: '7L - 10L', rate: 10, tax: slabTax });
  }

  // 10L - 12L: 15%
  if (taxableIncome > 1000000) {
    const slabAmount = Math.min(200000, taxableIncome - 1000000);
    const slabTax = slabAmount * 0.15;
    tax += slabTax;
    slabs.push({ range: '10L - 12L', rate: 15, tax: slabTax });
  }

  // 12L - 15L: 20%
  if (taxableIncome > 1200000) {
    const slabAmount = Math.min(300000, taxableIncome - 1200000);
    const slabTax = slabAmount * 0.20;
    tax += slabTax;
    slabs.push({ range: '12L - 15L', rate: 20, tax: slabTax });
  }

  // > 15L: 30%
  if (taxableIncome > 1500000) {
    const slabAmount = taxableIncome - 1500000;
    const slabTax = slabAmount * 0.30;
    tax += slabTax;
    slabs.push({ range: '> 15L', rate: 30, tax: slabTax });
  }

  let rebate = 0;
  // Rebate u/s 87A for New Regime is up to 7L income
  if (taxableIncome <= 700000) {
    rebate = tax;
    tax = 0;
  }

  const cess = tax * 0.04;
  const totalTax = tax + cess;

  return {
    regime: 'new',
    grossSalary: inputs.grossSalary,
    standardDeduction,
    totalDeductions,
    taxableIncome,
    taxBeforeCess: tax,
    rebate,
    cess,
    totalTax,
    slabs
  };
};
