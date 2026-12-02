
export type TransactionType = 'income' | 'expense';
export type TransactionStatus = 'paid' | 'pending';
export type PaymentMethod = 'credit_card' | 'debit_card' | 'cash' | 'pix' | 'direct_debit' | 'bank_transfer' | 'deposit' | 'boleto';

export enum WalletType {
  BANK = 'BANK',
  CREDIT_CARD = 'CREDIT_CARD',
  MEAL_TICKET = 'MEAL_TICKET', // Vale Refeição/Alimentação
  OTHER = 'OTHER'
}

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
  color?: string;
  icon?: string;
  observation?: string; // Observação opcional para a carteira
  creditCardDueDate?: number; // Dia do vencimento
  creditLimit?: number; // Limite total
  initialUsed?: number; // Valor já usado inserido manualmente
  lastPaymentDate?: string; // Data do último pagamento de fatura
  nextDueDate?: string; // Próxima data de vencimento de fatura
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string; // 'blue', 'red', 'green', etc.
  icon?: string;
  isDefault?: boolean;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  time?: string;
  status: TransactionStatus;
  isRecurring?: boolean;
  paymentMethod?: PaymentMethod;
  debtId?: string; // ID da dívida vinculada (se houver)
  observation?: string; // Notas opcionais do usuário
  autoPay?: boolean; // Lançamento automático na data
  order?: number; // Ordem de exibição no dia
  googleEventId?: string; // ID do evento no Google Calendar
  walletId?: string; // ID da carteira/banco onde foi pago/recebido
  isGhost?: boolean; // Transação futura projetada (não salva no banco)
  groupId?: string; // ID de agrupamento para transações parceladas/recorrentes
}

export interface InvestmentHistory {
  id: string;
  date: string;
  amount: number;
  type: 'contribution' | 'withdrawal' | 'yield';
}

export interface Investment {
  id: string;
  name: string;
  amount: number; // Valor Atual (Mercado)
  investedAmount?: number; // Custo de Aquisição (Para cálculo de ROI)
  targetAmount: number;
  type: string;
  date: string;
  assetCategory?: 'market' | 'fund';
  institution?: string; // Banco ou Instituição Financeira
  fundProduct?: string; // Fundo de Investimento ou Produto
  lastContribution?: number; // Valor do último aporte/investimento (adicionado para caixinhas)
  lastContributionDate?: string; // Data do último aporte
  history?: InvestmentHistory[];
  // Campos Estratégia Bola de Neve (FIIs, Fiagros e Dividendos)
  ticker?: string; // Ex: MXRF11, VGIA11, XPML11
  sharesCount?: number; // Quantidade atual de cotas possuídas
  sharePrice?: number; // Preço atual de cada cota (R$)
  dividendPerShare?: number; // Rendimento / Dividendo médio mensal por cota (R$)
  magicNumberTarget?: number; // Número mágico customizado (ou calculado automaticamente)
  isSnowballActive?: boolean; // Se o ativo faz parte da estratégia Bola de Neve
  fiiSegment?: string; // Papel / CRI, Tijolo / Logística, Shopping, Fiagro, FoF, Infra, Ações
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  month?: string; // Formato "YYYY-MM" (opcional se for recorrente)
  isRecurring: boolean; // Se true, aplica-se a qualquer mês que não tenha um budget específico
  type?: 'expense' | 'investment'; // 'expense' (limite de gastos) ou 'investment' (meta de aportes)
  targetInvestmentId?: string; // ID opcional do investimento/caixinha específico ou 'ALL'
}

export interface Debt {
  id: string;
  creditor: string; // Nome do banco/loja
  originalAmount: number; // Valor original da dívida
  currentAmount: number; // Valor atual com juros abusivos
  targetAmount: number; // Quanto você quer pagar (acordo) ou dívida negociada
  agreedAmount?: number; // Valor final fechado no acordo
  hasDownPayment?: boolean; // Se teve entrada na negociação
  downPaymentAmount?: number; // Valor da entrada
  dueDate: string; // Data original do vencimento (para prescrição)
  status: 'open' | 'negotiating' | 'agreement' | 'paid';
  platform?: string; // Onde está sendo negociado (Serasa, Desenrola, etc)
  notes?: string;
}

export type ShoppingCategory = 'Hortifruti' | 'Carnes' | 'Laticínios' | 'Mercearia' | 'Bebidas' | 'Limpeza' | 'Higiene' | 'Padaria' | 'Outros' | string;

export const DEFAULT_SHOPPING_CATEGORIES: string[] = [
  'Hortifruti',
  'Carnes',
  'Laticínios',
  'Mercearia',
  'Padaria',
  'Bebidas',
  'Limpeza',
  'Higiene',
  'Outros'
];

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  unit?: string; // e.g., 'un', 'kg', 'g', 'cx', 'pct', 'L'
  brand?: string; // Marca opcional do produto
  actualPrice: number; // O valor que o usuário digita no mercado (calculadora)
  referencePrice?: number; // Previsão de custo
  isChecked: boolean; // Se já pegou o item
  purchasedQuantity?: number; // Quantidade comprada até agora (para compras parciais)
  isPartial?: boolean; // Se a compra foi parcial (ainda falta quantidade para completar)
  category?: ShoppingCategory; // Novo campo
  observation?: string; // Observação opcional
  month?: string; // Formato "YYYY-MM" para histórico mensal
  purchaseDate?: string; // Data da compra (YYYY-MM-DD)
}

export interface RegisteredProduct {
  id: string;
  name: string;
  category: ShoppingCategory;
  unit: string;
  brand?: string;
  defaultPrice?: number;
  isBlacklisted?: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  minQuantity?: number; // Quantidade ideal ou mínima para reposição
  referencePrice?: number; // Preço de referência unitário (R$)
  isMandatory?: boolean; // Item obrigatório nas compras de estoque (sempre pelo menos +1)
  updatedAt?: string;
  firstAddedAt?: string;
  persistedMonthsCount?: number; // Quantidade de meses que persistiu no estoque
}

export interface ReplenishmentLog {
  id: string;
  itemName: string;
  quantityAdded: number;
  unit: string;
  category: string;
  date: string; // ISO format
  type: 'purchase' | 'manual';
}

// --- KANBAN TYPES ---
export interface KanbanTag {
  id: string;
  name: string;
  color: string; // 'blue' | 'green' | 'yellow' | 'purple' | 'rose' | 'slate'
}

export interface KanbanComment {
  id: string;
  text: string;
  createdAt: string; // ISO Date
}

export interface KanbanAttachment {
  id: string;
  name: string;
  url: string;
}

export interface KanbanSubtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface KanbanCard {
  id: string;
  title: string;
  amount: number;
  color: string; // Main card color (border)
  description?: string;
  tags?: KanbanTag[]; // New field for labels
  dueDate?: string; // ISO Date
  comments?: KanbanComment[];
  attachments?: KanbanAttachment[];
  subtasks?: KanbanSubtask[];
  investmentId?: string; // ID da caixinha / investimento vinculado
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: KanbanCard[];
  isConclusion?: boolean; // Se true, soltar um card aqui dispara a criação de transação
  order: number;
}

export interface KanbanBoard {
  id: string;
  title: string;
  columns: KanbanColumn[];
}

// --- NOTES TYPES ---
export interface Note {
  id: string;
  title: string;
  content: string;
  date: string; // ISO Date
  color: 'slate' | 'yellow' | 'green' | 'blue' | 'rose' | 'purple';
  isPinned: boolean;
  category?: string; // Faixa/Categoria da nota
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (data: AppData) => boolean;
  getProgress: (data: AppData) => number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// --- SNOWBALL AI PERSISTENCE TYPES ---
export interface PersistedSnowballAIAnalysis {
  recommendation: any; // SnowballAIRecommendation structure
  contributionAmount: number;
  lastAnalyzedAt: string; // ISO date string
  isCustomAI: boolean;
  notes?: string;
}

// --- WEALTH PLANNER TYPES ---
export type RiskProfile = 'conservative' | 'moderate' | 'aggressive';

export interface WealthProfile {
  age: number;
  retirementAge: number;
  riskProfile: RiskProfile;
  monthlyContributionOverride?: number; // Se o usuário quiser simular aportar diferente do real
  retirementRate?: number; // Taxa de rendimento mensal alvo (ex: 1%)
}

export interface PasswordEntry {
  id: string;
  title: string;
  username: string;
  encryptedPassword: string;
  url?: string;
  notes?: string;
  category?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgendaEvent {
  id: string;
  title: string;
  description?: string;
  color?: string;
  startDate: string; // ISO datetime or YYYY-MM-DD
  endDate: string; // ISO datetime or YYYY-MM-DD
  allDay: boolean;
  isRecurring?: boolean;
  recurrencePeriod?: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom_days' | 'every_other_day';
  recurrenceDays?: number[]; // 0=Sunday, 1=Monday... used for custom_days
  recurrenceEndDate?: string;
  isRoutine?: boolean; // Se é uma rotina
  completedDates?: string[]; // Datas (YYYY-MM-DD) em que foi concluído
  checklist?: { id: string; text: string; isCompleted: boolean }[];
  isGhost?: boolean;
  updatedAt?: string;
}

// --- TASKS TYPES ---
export interface TaskList {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  listId: string;
  title: string;
  description?: string;
  dueDate?: string; // YYYY-MM-DD
  completed: boolean;
  urgent?: boolean;
  important?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PixKeyType = 'cpf' | 'email' | 'phone' | 'random' | 'other';

export interface PixKey {
  id: string;
  bank: string;
  type: PixKeyType;
  key: string;
  label?: string;
  createdAt: string;
}

export interface HabitEntry {
  status: 'done' | 'missed';
  date: string; // YYYY-MM-DD
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  createdAt: string;
  startDate?: string;
  description?: string;
  punishment?: number; // Punição em dias (1 a 5)
  targetDays: number; // Quantidade de dias escolhida
  entries: Record<number, HabitEntry>; // dayIndex (0 to targetDays-1) -> entry
  completedDates?: string[]; // Legacy
}

export interface FinancialChallengeEntry {
  number: number; // 1 até N
  amount: number; // R$ number
  completedAt: string; // YYYY-MM-DD
  note?: string;
}

export interface FinancialChallenge {
  id: string;
  title: string;
  startNumber: number; // Sempre 1
  targetNumber: number; // N (ex: 100, 500, 1000)
  totalTargetAmount: number; // N * (N + 1) / 2
  startDate: string; // YYYY-MM-DD
  deadline?: string; // YYYY-MM-DD (prazo)
  description?: string;
  color?: string;
  icon?: string;
  completedEntries: Record<number, FinancialChallengeEntry>; // chave é o número (1..N)
  createdAt: string;
  status: 'active' | 'completed' | 'archived';
}

export interface AppData {
  transactions: Transaction[];
  categories: Category[]; // New field
  investments: Investment[];
  budgets: Budget[];
  debts: Debt[];
  shoppingList: ShoppingItem[];
  registeredProducts?: RegisteredProduct[];
  inventoryList?: InventoryItem[];
  replenishmentHistory?: ReplenishmentLog[];
  shoppingBudget?: number; // Novo campo: Teto de gastos da ida ao mercado
  shoppingCategories?: string[]; // Novo campo: Categorias de compras customizáveis
  kanbanColumns: KanbanColumn[]; // Legacy: Mantido para migração se necessário
  kanbanBoards: KanbanBoard[]; // Novo campo: Múltiplos Quadros
  notes: Note[]; // Novo campo: Notas
  passwords: PasswordEntry[]; // Novo campo: Senhas
  agendaEvents: AgendaEvent[]; // Novo campo: Agenda Geral
  taskLists: TaskList[]; // Novo campo: Listas de Tarefas
  tasks: Task[]; // Novo campo: Tarefas
  pixKeys: PixKey[]; // Novo campo: Chaves Pix
  habits: Habit[]; // Novo campo: Hábitos
  financialChallenges?: FinancialChallenge[]; // Desafio Financeiro (ex: 1 a 500, 1 a 1000)
  workProjects?: WorkProject[]; // Projetos de Trabalho
  workGoals?: WorkGoal[]; // Metas de Trabalho
  dailyRoutines?: DailyRoutine[]; // Checklists diárias que resetam
  unlockedBadges: string[];
  wallets?: Wallet[]; // Novo campo: Carteiras/Bancos
  driveLink?: string; // Novo campo: Link do Drive
  wealthProfile?: WealthProfile;
  walletBalance?: number; // Saldo calculado e persistido para performance
  scoreSerasa?: number;
  scoreSerasaUpdatedAt?: string;
  scoreSerasaHistory?: { score: number, date: string }[];
  snowballAIAnalysis?: PersistedSnowballAIAnalysis;
  workoutProjects?: WorkoutProject[];
  workoutProjectPhases?: WorkoutProjectPhase[];
  workoutSteps?: WorkoutStep[];
  workoutCheckins?: WorkoutCheckin[];
  workoutRoutines?: WorkoutRoutine[];
  sportsBettingData?: SportsBettingData;
}

export enum View {
  DASHBOARD = 'DASHBOARD',
  FINANCEIRO_DASHBOARD = 'FINANCEIRO_DASHBOARD',
  INVESTMENTS_DASHBOARD = 'INVESTMENTS_DASHBOARD',
  PLANEJAMENTO_DASHBOARD = 'PLANEJAMENTO_DASHBOARD',
  SAUDE_DASHBOARD = 'SAUDE_DASHBOARD',
  TRANSACTIONS = 'TRANSACTIONS',
  INVESTMENTS = 'INVESTMENTS',
  STOCKS_GROWTH = 'STOCKS_GROWTH', // Motor de Crescimento (Ações B3)
  MERCADO_ESPORTIVO = 'MERCADO_ESPORTIVO', // Gestão de Risco & Juros Compostos (Mercado Esportivo)
  SNOWBALL = 'SNOWBALL',
  FINANCIAL_CHALLENGES = 'FINANCIAL_CHALLENGES',
  BUDGETS = 'BUDGETS',
  SUBSCRIPTIONS = 'SUBSCRIPTIONS',
  CALENDAR = 'CALENDAR',
  AI_ASSISTANT = 'AI_ASSISTANT',
  DEBTS = 'DEBTS',
  SHOPPING_LIST = 'SHOPPING_LIST',
  WEALTH_PLANNER = 'WEALTH_PLANNER',
  KANBAN = 'KANBAN',
  NOTES = 'NOTES',
  PASSWORDS = 'PASSWORDS',
  PIX_KEYS = 'PIX_KEYS',
  PRODUCTIVITY = 'PRODUCTIVITY',
  DAILY_ROUTINES = 'DAILY_ROUTINES',
  WORK_GOALS = 'WORK_GOALS',
  TREINO = 'TREINO',
  WALLETS = 'WALLETS', // Gerenciamento de Carteiras
  SETTINGS = 'SETTINGS',
  INVENTORY = 'INVENTORY'
}

export interface DailyRoutine {
  id: string;
  title: string;
  lastCompletedDate?: string; // YYYY-MM-DD
  completedDates?: string[]; // Arrays de datas em que a rotina foi marcada
  order?: number;
  time?: string; // HH:mm
  eventId?: string; // Links to agenda event
}

export interface WorkoutProject {
  id: string;
  name: string; // Ex: Bulk Base 2026
  objective: string; // Ex: Ganho de massa com mínimo acúmulo de gordura
  description: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  status: 'Planejado' | 'Em andamento' | 'Pausado' | 'Finalizado';
  priority: 'Alta' | 'Média' | 'Baixa';
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutProjectPhase {
  id: string;
  projectId: string;
  name: string; // Ex: Adaptação
  period: string; // Ex: Semana 1 a 2
  objective: string; // Ex: Voltar ritmo, controlar dores
  order: number;
}

export interface WorkoutStep {
  id: string;
  projectId: string;
  name: string; // Ex: Etapa 1: Retorno
  duration: string; // Ex: 2 semanas
  intensity: string; // Ex: leve/moderada
  focus: string; // Ex: técnica, mobilidade
  strategy?: string; 
  techniques?: string;
  volume?: string;
  order: number;
}

export interface WorkoutCheckin {
  id: string;
  projectId: string;
  date: string; // YYYY-MM-DD
  weight?: number;
  measurements?: string; // Observações sobre medidas
  photos?: string[]; // URLs das fotos
  loads?: string; // Carga dos principais
  energyLevel?: number; // 1-5
  sleepQuality?: number; // 1-5
  dietAdherence?: number; // 0-100%
  notes?: string;
  adjustments?: string;
  createdAt: string;
}

export type LoadType = 'total' | 'per_side';

export interface RoutineExerciseSet {
  id: string;
  reps: string;
  rest: string;
  technique?: string;
  load?: string;
  loadType?: LoadType;
  dropLoads?: string[];
  dropReps?: string[];
  bisetExerciseName?: string;
  bisetReps?: string;
  bisetLoad?: string;
  loadHistory?: { date: string; load: string; loadType?: LoadType; reps?: string; notes?: string; id: string }[];
}

export interface RoutineExercise {
  id: string;
  name: string;
  // Maintained for backwards compatibility, but optional now if setsData is used
  sets?: string;
  reps?: string;
  rest?: string;
  technique?: string;
  
  setsData?: RoutineExerciseSet[]; // Nova abordagem para séries individuais
  notes?: string;
  currentLoad?: string;
  targetLoadType?: LoadType;
  progressionMethod?: string;
  loadHistory?: { date: string; load: string; loadType?: LoadType; reps?: string; notes?: string; id: string }[];
}

export interface RoutineDay {
  id: string;
  name: string; // Ex: Treino A - Peito, Segunda-feira
  dayOfWeek?: number; // 0 (Sun) to 6 (Sat)
  exercises: RoutineExercise[];
  scheduledDate?: string; // Data prevista para este treino (YYYY-MM-DD)
  lastCompletedDate?: string; // Data da última conclusão (YYYY-MM-DD)
  completedDates?: string[]; // Histórico de conclusões
}

export interface WorkoutRoutine {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  startDate?: string; // Data de início do ciclo (YYYY-MM-DD)
  endDate?: string; // Data de término opcional (YYYY-MM-DD)
  restDays?: number[]; // Dias de descanso semanais: 0 (Dom) a 6 (Sáb)
  isCycleCompleted?: boolean; // Se atingiu a data final do projeto e finalizou
  days: RoutineDay[];
  createdAt: string;
  updatedAt: string;
}

export type WorkGoalUnit = 'hours' | 'minutes' | 'deliveries';

export interface WorkProject {
  id: string;
  name: string;
  description?: string;
  color?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface WorkGoalFinalization {
  id: string;
  finalizedAt: string;
  startDate?: string;
  endDate?: string;
  targetQuantity: number;
  completedQuantity: number;
  percentage: number;
  unitType?: WorkGoalUnit;
  unitValue?: number;
  totalValue: number;
  notes?: string;
  historyEntries?: { id: string; date: string; hours: number; notes?: string; value?: number }[];
}

export interface WorkGoal {
  id: string;
  projectId?: string;
  title: string;
  targetHours: number; // quantidade alvo (horas, minutos ou entregas)
  completedHours: number; // quantidade realizada acumulada
  unitType?: WorkGoalUnit; // 'hours' | 'minutes' | 'deliveries'
  unitValue?: number; // valor monetário por hora, minuto ou entrega (R$)
  startDate?: string;
  deadline?: string;
  history?: { id: string; date: string; hours: number; notes?: string; value?: number }[];
  finalizations?: WorkGoalFinalization[];
  isCompleted?: boolean;
  status?: 'active' | 'completed';
  createdAt: string;
}

// ==========================================
// 🚀 MOTOR DE CRESCIMENTO (AÇÕES) TYPES
// ==========================================

export type StockClassification = 'QUALITY_COMPOUNDER' | 'GROWTH';
export type StockSemaphore = 'APORTAR' | 'AGUARDAR' | 'REAVALIAR' | 'TESE_DETERIORADA';
export type StockRiskLevel = 'BAIXO' | 'MODERADO' | 'ELEVADO' | 'CRITICO';
export type StockDataConfidence = 'ALTA' | 'MEDIA' | 'NAO_CONFIRMADO';
export type StockReevaluationStatus = 'TESE_MANTIDA' | 'ATENCAO' | 'TESE_ENFRAQUECIDA' | 'MUDANCA_ESTRUTURAL';

export interface StockPillarDetail {
  score: number; // e.g. 24
  max: number;   // e.g. 25
  label: string; // "Crescimento"
  metrics: string[]; // ["CAGR Receita 5A: +18.4%", "CAGR Lucro 5A: +21.2%"]
  justification: string;
}

export interface StockGrowthPillars {
  growth: StockPillarDetail;           // Peso 25
  profitability: StockPillarDetail;    // Peso 20
  financialHealth: StockPillarDetail;  // Peso 20
  cashGeneration: StockPillarDetail;   // Peso 15
  valuation: StockPillarDetail;        // Peso 10
  qualityResilience: StockPillarDetail;// Peso 10
}

export interface StockTrigger {
  id: string;
  condition: string;
  status: 'NORMAL' | 'ATENCAO' | 'VIOLADO';
  motive: string;
  recommendedAnalysis: string;
}

export interface StockSpecificRisk {
  id: string;
  name: string;
  level: StockRiskLevel;
  description: string;
  mitigation: string;
}

export interface StockAsset {
  ticker: string;
  name: string;
  sector: string;
  subsector?: string;
  currentPrice: number;
  changePercent?: number;
  classification: StockClassification;
  growthScore: number; // 0 - 100
  semaphore: StockSemaphore;
  riskLevel: StockRiskLevel;
  valuationStatus: 'Muito Atrativo' | 'Atrativo' | 'Neutro / Justo' | 'Esticado / Caro' | 'Excessivamente Caro';
  growthPace: 'Muito Forte' | 'Forte' | 'Moderado' | 'Em Aceleração' | 'Estável';
  qualityRating: 'Excepcional' | 'Excelente' | 'Boa' | 'Em Observação';
  
  // Fundamentals
  revenueCagr5y: number; // %
  revenueCagr3y: number; // %
  profitCagr5y: number;  // %
  profitCagr3y: number;  // %
  ebitdaCagr3y: number;  // %
  roic: number;          // %
  roe: number;           // %
  netMargin: number;     // %
  grossMargin: number;   // %
  operatingMargin: number; // %
  netDebtToEbitda: number; // x
  interestCoverage: number; // x
  cashPosition: string;  // e.g. "R$ 6.2 bi (Caixa Líquido)"
  fcfYield: number;      // %
  fcfConversion: number; // % (FCF / Lucro Líquido)
  fcfConsistency: string;// e.g. "Positivo e crescente nos últimos 5 anos"
  
  // Valuation metrics
  peRatio: number;       // P/L
  historicalAvgPe: number; // P/L Médio 5 anos
  evEbitda: number;      // EV/EBITDA
  pegRatio: number;      // PEG
  pToFcf: number;        // P/FCF
  fairPriceEstimated?: number;
  safetyMarginPercent?: number;

  // Resilience & Moat
  moat: string;
  pricingPower: string;
  governanceLevel: string; // Novo Mercado / B3
  crisisHistory: string;

  // Breakdown & Analysis
  pillars: StockGrowthPillars;
  analystVerdict: string;
  asymmetryReason?: string; // Motivo de vitória na assimetria
  keyStrengths: string[];
  keyRisks: StockSpecificRisk[];
  triggers: StockTrigger[];

  // Trust & Metadata
  dataConfidence: StockDataConfidence;
  dataSource: string;
  lastAuditDate: string;
  isRealTimeQuote?: boolean;
}

export interface StockSnapshot {
  id: string;
  ticker: string;
  date: string;
  price: number;
  growthScore: number;
  revenueCagr5y: number;
  profitCagr5y: number;
  roic: number;
  roe: number;
  netMargin: number;
  netDebtToEbitda: number;
  fcfYield: number;
  peRatio: number;
  semaphore: StockSemaphore;
  analystTake: string;
  thesisStatus: StockReevaluationStatus;
}

export interface StockContribution {
  id: string;
  date: string;
  ticker: string;
  sharesCount: number;
  pricePurchased: number;
  totalAmount: number;
  growthScoreAtPurchase: number;
  semaphoreAtPurchase: StockSemaphore;
  notes?: string;
}

export interface StockReevaluationAudit {
  id: string;
  ticker: string;
  auditDate: string;
  previousSnapshot: StockSnapshot;
  currentData: StockAsset;
  whatChanged: string[];
  impactLevel: 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';
  status: StockReevaluationStatus;
  newGrowthScore: number;
  analystConclusion: string;
}

export interface StockAIEvaluationAssetRank {
  ticker: string;
  name: string;
  sector: string;
  currentPrice: number;
  aiGrowthScore: number; // 0-100
  semaphore: StockSemaphore; // APORTAR | AGUARDAR | REAVALIAR | TESE_DETERIORADA
  riskLevel: StockRiskLevel;
  asymmetryRank: number; // 1, 2, 3...
  asymmetryScore: number; // 0-100
  valuationStatus: string;
  fairPriceEstimated?: number;
  safetyMarginPercent?: number;
  highlightRationale: string;
  growthDriver: string;
  mainRiskAlert: string;
}

export interface StockAIEvaluationReport {
  id: string;
  analyzedAt: string;
  aporteConsidered: number;
  macroContext: {
    interestRateScenario: string;
    sectorOutlook: string;
    summaryVerdict: string;
  };
  topPick: {
    ticker: string;
    name: string;
    sector: string;
    currentPrice: number;
    fairPriceEstimated: number;
    safetyMarginPercent: number;
    growthScore: number;
    semaphore: StockSemaphore;
    whyTopPick: string;
    recommendedAllocationPercent: number;
    targetSharesForAporte?: number;
  };
  rankedAssets: StockAIEvaluationAssetRank[];
  tacticalAdvice: string[];
  riskAlerts: string[];
  sources?: { title: string; uri: string }[];
  isCustomAI?: boolean;
}

// ==========================================
// MERCADO ESPORTIVO: GESTÃO DE RISCO & JUROS COMPOSTOS
// ==========================================

export type SportsBetStatus = 'WIN' | 'LOSS' | 'VOID' | 'HALF_WIN' | 'HALF_LOSS' | 'PENDING';

export interface SportsBettingConfig {
  initialBankroll: number; // Capital Inicial (R$)
  currentBankroll: number; // Banca Ativa Atual (R$)
  protectedVault: number; // Cofre de Proteção / Reserva Segura Acumulada (R$)
  stakePercentage: number; // Exposição por Entrada (% da banca atual, ex: 2%, 3%, 5%)
  compoundPercentage: number; // % do Lucro líquido reinvestido na banca ativa (Juros Compostos, ex: 70%)
  protectionPercentage: number; // % do Lucro líquido travado e guardado no cofre de proteção (ex: 30%)
  protectionInvestmentId?: string; // ID do investimento de destino (Caixinha, Ação, FII) onde a proteção será investida
  minimumStake?: number; // Valor mínimo por entrada (R$, opcional)
  stopLossPercentage?: number; // Limite de Stop Loss móvel do projeto (% da maior banca ativa histórica)
  stopLossDaily?: number; // Limite de perda diária opcional
  stopGainDaily?: number; // Limite de ganho diário opcional
  strategyName?: string; // Nome da estratégia / Gestão de Banca
  notes?: string;
  updatedAt?: string;
}

export interface SportsBetOperation {
  id: string;
  date: string; // ISO date string ou YYYY-MM-DD
  time?: string; // HH:mm
  event: string; // Ex: Real Madrid vs Barcelona
  sport: string; // Futebol, Basquete, Tênis, E-Sports, Vôlei, Outros
  competition?: string; // Ex: Premier League, Champions League, NBA, Brasileirão
  market: string; // Ex: Over 2.5 Gols, Match Odds (1X2), Ambas Marcam, Handicap Asiático -0.5
  odds: number; // Cotação (ex: 1.85)
  stake: number; // Valor da entrada (R$)
  stakePercentageUsed?: number; // % da banca na época da entrada
  status: SportsBetStatus; // WIN, LOSS, VOID, HALF_WIN, HALF_LOSS, PENDING
  netProfit: number; // Lucro líquido em R$ (positivo para win, negativo para loss, zero para void)
  grossReturn?: number; // Retorno bruto total
  compoundAmount: number; // Valor destinado aos juros compostos (adicionado à banca ativa)
  protectedAmount: number; // Valor destinado à proteção de risco (guardado no cofre)
  bankrollBefore?: number; // Banca ativa antes da operação
  bankrollAfter: number; // Banca ativa após o resultado
  vaultAfter: number; // Saldo do cofre de proteção após o resultado
  notes?: string;
}

export interface SportsBettingVaultTransfer {
  id: string;
  date: string;
  type: 'WITHDRAWAL' | 'REINJECT_TO_BANKROLL';
  amount: number;
  notes?: string;
}

export type SportsBettingProjectStatus = 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ARCHIVED';

export interface SportsBettingProject {
  id: string;
  name: string;
  description?: string;
  bookmaker?: string; // ex: Bet365, Betano, Pinnacle, Betfair, Stake, etc.
  sportFocus?: string; // ex: Futebol, Basquete, E-Sports, Multi-esportes
  targetGoal?: number; // Meta de banca ou lucro em R$ (opcional)
  color?: string; // emerald, blue, indigo, violet, amber, rose, cyan
  status: SportsBettingProjectStatus;
  config: SportsBettingConfig;
  operations: SportsBetOperation[];
  vaultTransfers?: SportsBettingVaultTransfer[];
  createdAt: string;
  updatedAt: string;
}

export interface SportsBettingMultiProjectData {
  activeProjectId: string | null;
  projects: SportsBettingProject[];
}

export interface SportsBettingData {
  config: SportsBettingConfig;
  operations: SportsBetOperation[];
  vaultTransfers?: SportsBettingVaultTransfer[];
}

