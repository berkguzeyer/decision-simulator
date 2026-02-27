export interface CityProfile {
  name: string;
  costOfLivingIndex: number;        // 1.0 = US average
  stateIncomeTaxRate: number;       // decimal, e.g. 0.05 = 5%
  monthlyRentEstimate: number;      // USD
  medianHomePriceEstimate: number;  // USD
  monthlyChildcareCost: number;     // USD (0 if N/A)
  lifestyleExpenseIndex: number;    // 1.0 = US average baseline
}

export const DEFAULT_CITY_PROFILE: CityProfile = {
  name: 'Austin, TX',
  costOfLivingIndex: 1.05,
  stateIncomeTaxRate: 0.0,
  monthlyRentEstimate: 1_800,
  medianHomePriceEstimate: 450_000,
  monthlyChildcareCost: 0,
  lifestyleExpenseIndex: 1.05,
};
