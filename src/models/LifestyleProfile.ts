export interface LifestyleProfile {
  leisureHoursPerWeek: number;    // 0–40
  healthScore: number;            // 0–1
  socialFulfillmentScore: number; // 0–1
  stressBaseLevel: number;        // 0–1 (intrinsic stress tolerance)
  personalGrowthScore: number;    // 0–1
}

export const DEFAULT_LIFESTYLE_PROFILE: LifestyleProfile = {
  leisureHoursPerWeek: 15,
  healthScore: 0.7,
  socialFulfillmentScore: 0.65,
  stressBaseLevel: 0.35,
  personalGrowthScore: 0.7,
};
