import type { CityProfile } from '../models/CityProfile';

// US average annual baseline lifestyle expenses excluding housing/childcare
const BASE_LIFESTYLE_ANNUAL = 24_000;

export interface AnnualExpenses {
  housing: number;         // annual rent
  childcare: number;       // annual childcare
  lifestyle: number;       // food, transport, subscriptions, etc.
  total: number;
}

/**
 * Computes annual living expenses based on city profile.
 * All figures are normalized to annual USD.
 */
export class ExpenseEngine {
  static compute(city: CityProfile): AnnualExpenses {
    const housing = city.monthlyRentEstimate * 12;
    const childcare = city.monthlyChildcareCost * 12;
    const lifestyle =
      BASE_LIFESTYLE_ANNUAL *
      city.costOfLivingIndex *
      city.lifestyleExpenseIndex;

    return {
      housing,
      childcare,
      lifestyle,
      total: housing + childcare + lifestyle,
    };
  }

  /**
   * Inflation-adjusted expenses for a future year.
   * Uses a standard 2.5% annual CPI approximation.
   */
  static inflationAdjusted(base: AnnualExpenses, yearIndex: number): AnnualExpenses {
    const factor = Math.pow(1.025, yearIndex);
    return {
      housing: base.housing * factor,
      childcare: base.childcare * factor,
      lifestyle: base.lifestyle * factor,
      total: base.total * factor,
    };
  }
}
