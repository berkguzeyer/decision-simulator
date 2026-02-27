export interface JobOffer {
  title: string;
  company: string;
  baseSalary: number;
  annualBonusPercent: number;    // 0–100 percentage
  salaryGrowthRate: number;      // annual decimal, e.g. 0.05 = 5%
  weeklyHours: number;           // 30–80
  commuteMinutesPerDay: number;  // 0–180
  careerGrowthMultiplier: number; // 0–2 scale
  jobStabilityScore: number;     // 0–1
  remoteFlexibilityScore: number; // 0–1
}

export const DEFAULT_JOB_OFFER: JobOffer = {
  title: 'Software Engineer',
  company: 'Company A',
  baseSalary: 120_000,
  annualBonusPercent: 10,
  salaryGrowthRate: 0.05,
  weeklyHours: 45,
  commuteMinutesPerDay: 30,
  careerGrowthMultiplier: 1.2,
  jobStabilityScore: 0.8,
  remoteFlexibilityScore: 0.6,
};
