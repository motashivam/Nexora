/** Domain types for the NEXORA wealth engine. All monetary values are INR unless suffixed Usd. */

export type RiskProfile = 'Conservative' | 'Moderate' | 'Aggressive';

export type FinancialGoalKind =
  | 'Buy a Home'
  | "Children's Education"
  | 'Emergency Fund'
  | 'Retirement'
  | 'Wealth Growth';

/** Raw row from src/data/digital_wealth_customer_data.csv (USD, as shipped). */
export interface CustomerRecord {
  id: string;
  age: number;
  gender: string;
  annualIncomeUsd: number;
  savingsUsd: number;
  investmentsUsd: number;
  riskProfile: RiskProfile;
  essentialSpendUsd: number;
  discretionarySpendUsd: number;
  topSpendingCategory: string;
  primaryGoal: FinancialGoalKind;
  /** Bank-style score, dataset range ≈400–849 on a 900 scale. */
  healthScore: number;
}

/** Curated demo identity layered over a CSV row. */
export interface Persona {
  customerId: string;
  name: string;
  firstName: string;
  segment: string;
  blurb: string;
}

export interface AssetSlice {
  key: string;
  label: string;
  value: number;
}

export interface Liability {
  key: string;
  label: string;
  outstanding: number;
  /** Monthly obligation (EMI or minimum due). */
  emi: number;
  note: string;
}

export interface SpendCategory {
  key: string;
  label: string;
  monthly: number;
  /** Percent change vs previous quarter (signed). */
  deltaPct: number;
  kind: 'essential' | 'discretionary';
}

export interface TrendPoint {
  month: string;
  value: number;
}

export interface CashflowPoint {
  month: string;
  essential: number;
  discretionary: number;
  invested: number;
}

export interface WealthMetrics {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  netWorthDeltaPct: number;
  monthlyIncome: number;
  monthlySpend: number;
  monthlySurplus: number;
  savingsRatioPct: number;
  debtRatioPct: number;
  monthlyObligations: number;
  emergencyMonths: number;
  liquidityScore10: number;
  healthScore: number;
  healthMax: number;
  investmentReadinessPct: number;
}

export interface Insight {
  title: string;
  body: string;
  tone: 'positive' | 'watch' | 'action';
}

export interface FinancialProfile {
  customer: CustomerRecord;
  persona: Persona | null;
  displayName: string;
  firstName: string;
  isHni: boolean;
  assets: AssetSlice[];
  liabilities: Liability[];
  spending: SpendCategory[];
  netWorthTrend: TrendPoint[];
  cashflow: CashflowPoint[];
  metrics: WealthMetrics;
  insights: Insight[];
}
