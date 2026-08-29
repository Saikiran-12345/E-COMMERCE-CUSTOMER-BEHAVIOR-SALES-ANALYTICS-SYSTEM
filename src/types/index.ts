// ============================================================
// CORE EXISTING TYPES
// ============================================================

export interface Product {
  productId: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  status: 'ACTIVE' | 'DRAFT';
  rating: number;
  totalSales: number;
  totalOrders: number;
  createdDate: string;
  supplierId?: string;
  sku?: string;
  tags?: string[];
  reorderPoint?: number;
  description?: string;
  weight?: number;
  dimensions?: string;
}

export interface ProductVariant {
  variantId: string;
  productId: string;
  attributes: { size?: string; color?: string; material?: string };
  sku: string;
  price: number;
  cost: number;
  stock: number;
  totalSales: number;
  status: 'ACTIVE' | 'DRAFT';
}

export interface Category {
  categoryId: string;
  name: string;
  description: string;
  productCount: number;
  sales: number;
  revenue: number;
  status: 'ACTIVE' | 'INACTIVE';
  targetRevenue?: number;
  icon?: string;
}

export interface Customer {
  customerId: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  country?: string;
  registrationDate: string;
  totalOrders: number;
  totalSpending: number;
  averageOrderValue: number;
  lastPurchaseDate: string;
  segment: 'NEW' | 'REGULAR' | 'LOYAL' | 'HIGH_VALUE' | 'INACTIVE' | 'AT_RISK' | 'CHURNED' | 'CHAMPION';
  status: 'ACTIVE' | 'INACTIVE';
  tags?: string[];
  referralSource?: string;
  preferredCategory?: string;
  lifetimeValue?: number;
  healthScore?: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  cost: number;
  quantity: number;
}

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED'
  | 'PARTIALLY_RETURNED';

export interface Order {
  orderId: string;
  customerId: string;
  customerName: string;
  orderDate: string;
  items: OrderItem[];
  totalAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  shippingAddress?: string;
  city?: string;
  country?: string;
  couponCode?: string;
  discountAmount?: number;
  shippingCost?: number;
  notes?: string;
  deliveredDate?: string;
  trackingNumber?: string;
}

export type CartActivityType = 'VIEW' | 'ADD_TO_CART' | 'REMOVE_FROM_CART' | 'ABANDON' | 'PURCHASE' | 'WISHLIST';

export interface CartActivity {
  activityId: string;
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
  activityType: CartActivityType;
  timestamp: string;
  cartValue: number;
  sessionId?: string;
  source?: string;
}

export type NotificationType =
  | 'LOW_STOCK'
  | 'ABANDONED_CART'
  | 'REVENUE_MILESTONE'
  | 'NEW_CUSTOMER'
  | 'LARGE_ORDER'
  | 'INACTIVE_CUSTOMER'
  | 'RETURN_REQUEST'
  | 'CAMPAIGN_ENDED'
  | 'COUPON_EXPIRING'
  | 'ANOMALY_DETECTED'
  | 'REORDER_NEEDED';

export interface Notification {
  notificationId: string;
  type: NotificationType;
  message: string;
  timestamp: string;
  isRead: boolean;
  entityId?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface ActivityLog {
  logId: string;
  user: string;
  action: string;
  details: string;
  timestamp: string;
  entityType?: string;
  entityId?: string;
  previousValue?: string;
  newValue?: string;
}

export interface Settings {
  theme: 'light' | 'dark';
  currencySymbol: string;
  dashboardPeriod: 'daily' | 'weekly' | 'monthly' | 'yearly';
  enableAlerts: boolean;
  enableRecommendations: boolean;
  lowStockThreshold?: number;
  revenueGoal?: number;
  timezone?: string;
  language?: string;
  dateFormat?: string;
}

export interface SalesForecast {
  date: string;
  predictedRevenue: number;
  lowerBound?: number;
  upperBound?: number;
  expectedTrend: 'UP' | 'DOWN' | 'STABLE';
  confidence?: number;
}

export interface Recommendation {
  productId: string;
  name: string;
  reason: string;
  score?: number;
  category?: string;
}

// ============================================================
// NEW: CRM MODULE
// ============================================================

export type CRMNoteType = 'GENERAL' | 'COMPLAINT' | 'COMPLIMENT' | 'FOLLOW_UP' | 'SALES' | 'SUPPORT';

export interface CRMNote {
  noteId: string;
  customerId: string;
  type: CRMNoteType;
  content: string;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
  isPinned: boolean;
}

export type CRMTaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';
export type CRMTaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface CRMTask {
  taskId: string;
  customerId: string;
  title: string;
  description: string;
  status: CRMTaskStatus;
  priority: CRMTaskPriority;
  dueDate: string;
  createdBy: string;
  createdAt: string;
  completedAt?: string;
}

export interface CustomerHealthScore {
  customerId: string;
  score: number; // 0-100
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  recencyScore: number;
  frequencyScore: number;
  monetaryScore: number;
  engagementScore: number;
  calculatedAt: string;
}

export interface CustomerJourneyEvent {
  eventId: string;
  customerId: string;
  eventType: 'REGISTRATION' | 'FIRST_PURCHASE' | 'REPEAT_PURCHASE' | 'COMPLAINT' | 'RETURN' | 'CAMPAIGN_CLICK' | 'COUPON_USED' | 'INACTIVE_PERIOD' | 'REACTIVATION';
  description: string;
  value?: number;
  timestamp: string;
  metadata?: Record<string, string>;
}

// ============================================================
// NEW: INVENTORY MODULE
// ============================================================

export type StockMovementType = 'PURCHASE' | 'SALE' | 'RETURN' | 'ADJUSTMENT' | 'DAMAGE' | 'RESTOCK';

export interface StockMovement {
  movementId: string;
  productId: string;
  productName: string;
  type: StockMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdBy: string;
  timestamp: string;
  referenceId?: string;
}

export type ABCClass = 'A' | 'B' | 'C';

export interface InventoryItem {
  productId: string;
  productName: string;
  category: string;
  currentStock: number;
  reorderPoint: number;
  reorderQuantity: number;
  unitCost: number;
  totalValue: number;
  abcClass: ABCClass;
  daysOfSupply: number;
  avgDailySales: number;
  lastRestockedDate: string;
  supplierId?: string;
  supplierName?: string;
}

// ============================================================
// NEW: CAMPAIGNS MODULE
// ============================================================

export type CampaignType = 'EMAIL' | 'SMS' | 'SOCIAL' | 'PUSH' | 'DISPLAY' | 'AFFILIATE';
export type CampaignStatus = 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';
export type TargetSegment = 'ALL' | 'NEW' | 'LOYAL' | 'HIGH_VALUE' | 'AT_RISK' | 'INACTIVE' | 'CHAMPION';

export interface Campaign {
  campaignId: string;
  name: string;
  type: CampaignType;
  status: CampaignStatus;
  targetSegment: TargetSegment;
  startDate: string;
  endDate: string;
  budget: number;
  actualSpend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenueAttributed: number;
  couponCode?: string;
  description: string;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
}

// ============================================================
// NEW: COUPONS MODULE
// ============================================================

export type CouponType = 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING' | 'BUY_X_GET_Y';
export type CouponStatus = 'ACTIVE' | 'EXPIRED' | 'DISABLED' | 'SCHEDULED';

export interface Coupon {
  couponId: string;
  code: string;
  type: CouponType;
  value: number;
  minimumOrderValue: number;
  maxUsageCount: number;
  currentUsageCount: number;
  applicableCategories: string[];
  startDate: string;
  expiryDate: string;
  status: CouponStatus;
  description: string;
  targetSegment?: TargetSegment;
  createdBy: string;
  createdAt: string;
  totalDiscountGiven: number;
  totalRevenueGenerated: number;
}

export interface CouponUsage {
  usageId: string;
  couponId: string;
  couponCode: string;
  customerId: string;
  customerName: string;
  orderId: string;
  discountAmount: number;
  orderTotal: number;
  usedAt: string;
}

// ============================================================
// NEW: RETURNS MODULE
// ============================================================

export type ReturnReason =
  | 'DEFECTIVE'
  | 'WRONG_ITEM'
  | 'NOT_AS_DESCRIBED'
  | 'CHANGED_MIND'
  | 'DAMAGED_IN_SHIPPING'
  | 'SIZE_FIT'
  | 'BETTER_PRICE_FOUND'
  | 'DUPLICATE_ORDER';

export type ReturnStatus = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'RECEIVED' | 'REFUNDED' | 'CLOSED';

export interface ReturnRequest {
  returnId: string;
  orderId: string;
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
  quantity: number;
  originalPrice: number;
  reason: ReturnReason;
  status: ReturnStatus;
  description: string;
  refundAmount: number;
  restockingFee: number;
  requestedAt: string;
  approvedAt?: string;
  receivedAt?: string;
  refundedAt?: string;
  processedBy?: string;
  notes?: string;
  imageUrl?: string;
}

// ============================================================
// NEW: SUPPLIER MODULE
// ============================================================

export type SupplierStatus = 'ACTIVE' | 'INACTIVE' | 'BLACKLISTED' | 'PENDING';
export type POStatus = 'DRAFT' | 'SENT' | 'CONFIRMED' | 'PARTIAL' | 'RECEIVED' | 'CANCELLED';

export interface Supplier {
  supplierId: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  status: SupplierStatus;
  leadTimeDays: number;
  paymentTerms: string;
  reliabilityScore: number;
  qualityScore: number;
  priceCompetitiveness: number;
  totalOrdersPlaced: number;
  totalAmountOrdered: number;
  onTimeDeliveryRate: number;
  joinedDate: string;
  notes?: string;
  categories: string[];
}

export interface PurchaseOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  receivedQuantity?: number;
}

export interface PurchaseOrder {
  poId: string;
  supplierId: string;
  supplierName: string;
  status: POStatus;
  items: PurchaseOrderItem[];
  totalAmount: number;
  expectedDeliveryDate: string;
  actualDeliveryDate?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
  receivedAt?: string;
}

// ============================================================
// NEW: ANALYTICS TYPES
// ============================================================

export interface CohortData {
  cohortMonth: string;
  cohortSize: number;
  retentionByMonth: number[];
  avgLTV: number;
  avgOrderValue: number;
}

export interface LTVRecord {
  customerId: string;
  customerName: string;
  segment: string;
  predictedLTV: number;
  historicalLTV: number;
  avgOrderValue: number;
  purchaseFrequency: number;
  estimatedLifespanMonths: number;
  acquisitionCost?: number;
  roi?: number;
}

export interface GeoRegion {
  regionId: string;
  city: string;
  state: string;
  country: string;
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  avgOrderValue: number;
  growthRate: number;
  topCategory: string;
}

export interface ForecastScenario {
  scenarioName: string;
  model: 'LINEAR' | 'MOVING_AVG' | 'WEIGHTED_AVG' | 'EXPONENTIAL' | 'ML';
  forecasts: SalesForecast[];
  accuracy?: number;
  mape?: number;
  rmse?: number;
  color: string;
}

export interface AnomalyEvent {
  anomalyId: string;
  detectedAt: string;
  metric: string;
  expectedValue: number;
  actualValue: number;
  deviation: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  isAcknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

export interface SearchLog {
  searchId: string;
  query: string;
  resultsCount: number;
  clickedEntityId?: string;
  clickedEntityType?: 'product' | 'customer' | 'order';
  timestamp: string;
  sessionId: string;
}

export interface BulkOperation {
  operationId: string;
  type: 'PRICE_UPDATE' | 'STOCK_UPDATE' | 'CATEGORY_CHANGE' | 'STATUS_CHANGE' | 'TAG_ADD' | 'TAG_REMOVE';
  entityType: 'product' | 'customer' | 'order';
  affectedIds: string[];
  parameters: Record<string, string | number | boolean>;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'ROLLED_BACK';
  affectedCount: number;
  createdBy: string;
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
  canRollback: boolean;
  rollbackData?: string;
}

export interface ProductAffinityRule {
  ruleId: string;
  productAId: string;
  productAName: string;
  productBId: string;
  productBName: string;
  support: number;
  confidence: number;
  lift: number;
  transactionCount: number;
}

export interface RevenueDecomposition {
  period: string;
  totalRevenue: number;
  byCategory: Record<string, number>;
  bySegment: Record<string, number>;
  byChannel: Record<string, number>;
  byRegion: Record<string, number>;
  avgOrderValue: number;
  orderCount: number;
  newCustomerRevenue: number;
  returningCustomerRevenue: number;
}

export interface InventoryAlert {
  alertId: string;
  productId: string;
  productName: string;
  alertType: 'CRITICAL_STOCK' | 'LOW_STOCK' | 'OVERSTOCK' | 'NO_MOVEMENT' | 'REORDER_NEEDED';
  currentStock: number;
  threshold: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
  isAcknowledged: boolean;
  suggestedAction: string;
}
