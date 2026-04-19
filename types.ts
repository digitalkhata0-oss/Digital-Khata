export interface SystemAdmin {
    email: string;
    role: 'super_admin' | 'support_staff';
    permissions: string[];
    createdAt: string;
}

export interface IdCardTheme {
    headerColor: string;
    accentColor: string;
    textColor: string;
    fontFamily: string;
}

export interface UserData {
    uid: string;
    factoryName: string;
    factoryCode?: string; 
    email: string;
    subscriptionStatus: 'trial' | 'active' | 'expired' | 'pending'; 
    trialEndsAt: string;
    subscriptionEndsAt: string | null;
    proprietorName: string;
    proprietorMobile: string;
    slogan: string;
    address: string;
    memoHeaderText?: string; // New field for Bismillah or other header text
    logoUrl?: string;
    fcmTokens?: string[];
    biometricEnabled?: boolean; 
    nextMemoNo?: number; // Tracks the next available memo number
    preferredPaymentMethod?: 'bkash' | 'nagad' | 'rocket' | 'bank'; // User preferred payment method
    idCardTheme?: IdCardTheme;
    referralCode?: string;
    referredBy?: string | null;
    balance?: number;
    isBanned?: boolean;
    allowedModules?: string[]; // For custom plans
    maxEmployees?: number; // For custom plans
}

export interface ReferralReward {
    id: string;
    referrerUid: string;
    referredUid: string;
    referredName: string;
    status: 'pending' | 'valid' | 'claimed' | 'rejected';
    createdAt: string;
    activatedAt?: string;
}

export interface Employee {
    id: string;
    uid: string;
    name: string;
    designation: string;
    bio: string;
    imageUrl: string;
    loginCode?: string; 
    biometricEnabled?: boolean;
    signatureUrl?: string;
    bloodGroup?: string;
    mobile?: string;
    role?: 'worker' | 'manager';
    permissions?: string[];
}

export interface Category {
    id: string;
    uid: string;
    name: string;
    rate?: number;
    fittingRate?: number;
    designation?: string; 
}

export interface DailyCategory {
    id: string;
    uid: string;
    name: string;
    type: 'income' | 'expense';
}

export interface WorkRecord {
    id: string;
    uid: string;
    date: string;
    employeeId: string;
    employeeName: string;
    workCategoryId: string;
    workCategoryName: string;
    quantity: number;
    ratePerPair: number;
    fittingQuantity: number;
    fittingRate: number;
    expense: number;
    status?: 'pending' | 'paid'; // New status field
    createdAt?: string;
}

export interface DailyRecord {
    id: string;
    uid: string;
    date: string;
    categoryId?: string; // Optional for backward compatibility
    description: string; // Will store "Category Name - Note"
    amount: number;
    type: 'income' | 'expense';
    createdAt: string;
}

export interface MemoItem {
    article: string;
    description: string;
    quantity: number;
    rate: number;
}

export interface MemoTemplate {
    id: string;
    uid: string;
    name: string;
    customerName: string;
    customerAddress: string;
    customerContact?: string;
    items: MemoItem[];
}

export interface SavedMemo {
    id: string;
    uid: string;
    memoNo: number;
    date: string;
    customerName: string;
    customerAddress: string;
    customerContact: string;
    items: MemoItem[];
    total: number;
    advance: number;
    due: number;
    createdAt: string;
}

export interface SubscriptionRequest {
    uid: string;
    factoryName: string;
    mobile: string;
    plan: 'monthly' | 'yearly' | 'custom' | string;
    method: 'bkash' | 'nagad' | 'rocket' | 'bank';
    amount: number;
    trxId: string;
    senderNumber: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: string;
    customPlanDetails?: {
        employeeCount: number;
        selectedModules: string[];
    };
}

export interface DynamicColumn {
    id: string;
    label: string;
    type: 'text' | 'number' | 'date' | 'boolean';
    required: boolean;
    width?: 'small' | 'medium' | 'large' | 'full';
}

export interface DynamicModule {
    id: string;
    name: string;
    icon: string;
    isActive: boolean;
    allowEmployees: boolean;
    columns: DynamicColumn[];
    createdAt: string;
}

export interface DynamicData {
    id: string;
    uid: string;
    moduleId: string;
    data: Record<string, any>;
    createdAt: string;
    createdBy: string; // 'admin' or employeeId
}