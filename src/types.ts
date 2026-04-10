export interface TaxBreakdown {
  regime: 'old' | 'new';
  grossSalary: number;
  standardDeduction: number;
  totalDeductions: number;
  taxableIncome: number;
  taxBeforeCess: number;
  rebate: number;
  cess: number;
  totalTax: number;
  slabs: {
    range: string;
    rate: number;
    tax: number;
  }[];
}

export interface TaxInputs {
  grossSalary: number;
  deduction80C: number;
  deduction80D: number;
  deduction80CCD: number;
  section24: number;
  hraExemption: number;
  otherDeductions: number;
}
