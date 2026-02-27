import { federalIncomeTax, ficaTax } from '../utils/math';

export interface TaxBreakdown {
  grossIncome: number;
  federalTax: number;
  stateTax: number;
  ficaTax: number;
  totalTax: number;
  netIncome: number;
  effectiveTaxRate: number;
}

/**
 * Pure tax calculation engine. Completely stateless.
 * Uses 2024 US federal brackets for single filers.
 */
export class TaxEngine {
  static compute(grossIncome: number, stateIncomeTaxRate: number): TaxBreakdown {
    const federal = federalIncomeTax(grossIncome);
    const fica = ficaTax(grossIncome);
    // State tax applied to gross (simplified; some states use AGI)
    const state = grossIncome * stateIncomeTaxRate;
    const totalTax = federal + fica + state;
    const netIncome = grossIncome - totalTax;

    return {
      grossIncome,
      federalTax: federal,
      stateTax: state,
      ficaTax: fica,
      totalTax,
      netIncome,
      effectiveTaxRate: grossIncome > 0 ? totalTax / grossIncome : 0,
    };
  }
}
