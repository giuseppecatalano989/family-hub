export interface User { id: string; name: string; email: string; role: 'admin' | 'member'; householdId: string }
export interface Category { id: string; name: string; color: string; percentage: number }
export interface Transaction { id: string; kind: 'income' | 'expense'; amount: number; category_id: string | null; description: string; date: string; author: string; recurring_id?: string | null; bank_account?: string | null; privacy?: 'mine' | 'others' }
export interface Goal { id: string; title: string; horizon: 'short' | 'medium' | 'long'; target: number; saved: number; initial_saved: number; due_date: string | null; monthly: number; is_primary: number }
export interface Contribution { id: string; goal_id: string; amount: number; author: string; created_at: string; automatic: number }
export interface ShoppingItem { id: string; name: string; quantity: string; section: string; checked: number; author: string }
export interface Attachment { id: string; original_name: string; size: number }
export interface Note { id: string; title: string; content: string; color: string; pinned: number; author: string; updated_at: string; attachments: Attachment[] }
export interface Bill {
  id: string; name: string; amount: number; category_id: string; due_day: number;
  start_month: string; reminder_days: number; active: number; due_date: string;
  payment: { transaction_id: string; amount: number; date: string; author: string } | null;
}
export interface Ingredient { id?: string; name: string; quantity: string; section: string }
export interface Meal { id: string; date: string; slot: 'lunch' | 'dinner'; title: string; servings: number; ingredients: Ingredient[]; notes: string; author: string; shoppingAdded: string[] }
export interface BackupStatus { mode?: 'cloud'; enabled: boolean; lastAt: string | null; nextAt: string | null; retention: number; error: string | null }
export interface FamilyState {
  household: { id: string; name: string };
  members: { id: string; name: string; role: string }[];
  recurring: RecurringRule[]; budgetTemplates: BudgetTemplate[]; activeTemplateId: string | null;
  categories: Category[]; transactions: Transaction[]; history: MonthSummary[]; budgetFallback: { month: string; amount: number } | null; balanceAnchor: { date: string; amount: number } | null; budgetSplit: Record<string, number> | null; advisor: AdvisorState; pantry: { available: boolean; remaining: number }; assistant: { available: boolean; remaining: number }; goals: Goal[]; contributions: Contribution[]; shopping: ShoppingItem[]; notes: Note[];
  deadlines: Deadline[]; waste: WasteSchedule[]; calendar: CalendarEvent[]; calendarColors: Record<string, string>; bills: Bill[]; meals: Meal[]; week: string; backups: BackupStatus | null;
  bank: BankState;
  notifications: { publicKey: string; types: Record<NotificationType, boolean>; devices: number };
  preferences: { showBankBalance: boolean; quickActions: boolean; dashboard: { order: DashboardCard[]; hidden: DashboardCard[] } };
}
export interface RecurringRule {
  id: string; kind: 'income' | 'expense'; start_month: string; effective_month: string;
  name: string; amount: number; category_id: string | null; day: number; end_month: string | null;
  enabled: number; active: boolean; author: string;
}
export interface BudgetTemplate {
  id: string; template_key: string; name: string; description: string;
  entries: { id: string; name: string; percentage: number }[];
}

export interface CalendarEvent {
  id: string; title: string; start_date: string; end_date: string; start_time: string; end_time: string;
  location: string; notes: string; recurrence: 'none' | 'weekly' | 'monthly' | 'yearly'; recurrence_until: string | null; owner_id: string | null; skipped: string[]; author: string;
}
export interface WasteSchedule { id: string; name: string; days: number[]; time_window: string; notes: string; color: string }

export interface Deadline {
  id: string; name: string; start_date: string; due_day: number; due_date: string;
  frequency: 'once' | 'monthly' | 'quarterly' | 'semiannual' | 'yearly'; requires_payment: number; amount: number | null;
  category_id: string | null; reminder_days: number; active: number;
  managed: { transaction_id: string | null; amount: number | null; category_id: string | null; handled_date: string; author: string } | null;
}

export interface BankAccount {
  id: string; connection_id: string; name: string; bank: string; owner: string; mine: boolean; iban_last4: string | null; currency: string;
  visibility: 'shared' | 'balance'; savings: boolean; import_from: string | null; balance: number | null; balance_kind: 'available' | 'booked' | null; balance_at: string | null;
  status: 'active' | 'expired' | 'error'; valid_until: string; last_sync_at: string | null; last_error: string | null;
}
export interface BankConnection { id: string; bank: string; country: string; status: 'active' | 'expired' | 'error'; valid_until: string; last_error: string | null }
export interface BankState { configured: boolean; total: number; savingsTotal: number; accounts: BankAccount[]; connections: BankConnection[]; savingsStrategy: 'primary' | 'proportional'; savingsUnassigned: number }
export type DashboardCard = 'income' | 'expense' | 'balance' | 'savings' | 'assistant' | 'spending' | 'advice' | 'home' | 'goals' | 'recent' | 'comparison';
export type NotificationType = 'notes' | 'shopping' | 'meals' | 'deadlines' | 'budget' | 'waste' | 'calendar' | 'bank';

// Totals of a past month for the comparison; categories maps category id ('' for unclassified) to cents.
export type MonthSummary = { month: string; income: number; budgetIncome: number; expense: number; categories: Record<string, number> };

// Budget reports: figures computed by the server (cents), advice written by Claude.
export interface BudgetAlert { categoryId: string; name: string; spent: number; limit: number; projected: number; status: 'over' | 'risk'; perDay: number }
export interface AdvisorReport {
  id: string; kind: 'weekly' | 'monthly'; period: string; month: string; createdAt: string; unread: boolean;
  headline: string; summary: string; tips: { kind: 'avoid' | 'adjust' | 'goal' | 'info'; title: string; detail: string }[];
  adjustment: { month: string; reason: string; split: Record<string, number>; applied: boolean; applicable: boolean } | null;
  alerts: BudgetAlert[];
  subscriptions: { key: string; name: string; monthly: number; yearly: number; increased: boolean }[];
  frequent: { key: string; name: string; count: number; total: number }[];
  duplicates: { name: string; amount: number; dates: string[] }[];
  deadlines: { name: string; date: string; amount: number }[];
  week: { from: string; to: string; total: number } | null;
}
export interface AdvisorState {
  configured: boolean; enabled: boolean; canManage: boolean; automatic: boolean; running: boolean; error: string | null;
  weekly: AdvisorReport | null; monthly: AdvisorReport | null; unread: boolean;
  hints: Record<string, string>; override: { month: string; fromReport: boolean } | null;
}
export interface PantryIngredient { name: string; quantity: string; section: string; available: boolean }
export interface PantryRecipe { title: string; servings: number; minutes: number | null; summary: string; notes: string; ingredients: PantryIngredient[] }
export interface PantryAnalysis { notice: string; found: { name: string; amount: string }[]; shopping: { name: string; quantity: string; section: string; reason: string }[]; recipes: PantryRecipe[]; remaining: number }

// Changes the assistant proposes (additions, expense categories, the custom
// budget split): each one is applied through the app's own
// routes only when a member confirms it.
type ProposedItem = { name: string; quantity: string; section: string };
export type AssistantProposal = { id: string } & (
  | { type: 'shopping'; items: ProposedItem[] }
  | { type: 'event'; event: { title: string; startDate: string; endDate: string; startTime: string; endTime: string; location: string; notes: string; recurrence: CalendarEvent['recurrence']; recurrenceUntil: string | null; personal: boolean } }
  | { type: 'meal'; meal: { date: string; slot: 'lunch' | 'dinner'; title: string; servings: number; ingredients: ProposedItem[]; notes: string } }
  | { type: 'note'; note: { title: string; content: string; color: string; pinned: boolean } }
  | { type: 'transaction'; transaction: { kind: 'income' | 'expense'; amount: number; categoryId: string | null; description: string; date: string } }
  | { type: 'categories'; changes: { id: string; description: string; amount: number; date: string; from: string | null; to: string }[] }
  | { type: 'budget'; split: { id: string; name: string; from: number; to: number }[]; reason: string }
  | { type: 'rule'; text: string }
  | { type: 'forget'; rules: { id: string; text: string }[] }
);
