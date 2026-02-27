import type { JobOffer } from './JobOffer';
import type { CityProfile } from './CityProfile';
import type { InvestmentStrategy } from './InvestmentStrategy';
import type { LifestyleProfile } from './LifestyleProfile';

import { DEFAULT_JOB_OFFER } from './JobOffer';
import { DEFAULT_CITY_PROFILE } from './CityProfile';
import { DEFAULT_INVESTMENT_STRATEGY } from './InvestmentStrategy';
import { DEFAULT_LIFESTYLE_PROFILE } from './LifestyleProfile';

export interface DecisionScenario {
  id: string;
  label: string;
  jobOffer: JobOffer;
  cityProfile: CityProfile;
  investmentStrategy: InvestmentStrategy;
  lifestyleProfile: LifestyleProfile;
}

export function createDefaultScenario(
  id: string,
  label: string
): DecisionScenario {
  return {
    id,
    label,
    jobOffer: { ...DEFAULT_JOB_OFFER },
    cityProfile: { ...DEFAULT_CITY_PROFILE },
    investmentStrategy: { ...DEFAULT_INVESTMENT_STRATEGY },
    lifestyleProfile: { ...DEFAULT_LIFESTYLE_PROFILE },
  };
}
