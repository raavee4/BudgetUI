export enum BudgetFrequency {
  Weekly = "Weekly",
  BiWeekly = "BiWeekly",
  Monthly = "Monthly",
}

export enum ReportFrequency {
  Weekly = "Weekly",
  BiWeekly = "BiWeekly",
  Monthly = "Monthly",
}

export enum SavingPreference {
  Low = "Low",
  Normal = "Normal",
  Aggressive = "Aggressive",
}

export interface ProfileResponse {
  monthlyIncome: number | null;
  age: number | null;
  budgetFrequency: BudgetFrequency;
  reportFrequency: ReportFrequency;
  savingPreference: SavingPreference;
}

export interface UpdateProfileRequest {
  monthlyIncome: number;
  age: number;
  budgetFrequency: BudgetFrequency;
  reportFrequency: ReportFrequency;
  savingPreference: SavingPreference;
}
