import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface ProductPricing {
    retailPrice: bigint;
    purchasePrice: bigint;
    salesPrice: bigint;
    wholesalePrice: bigint;
    profitPercentage: number;
}
export interface BillingLineItem {
    rate: bigint;
    productName: string;
    totalAmount: bigint;
    quantity: bigint;
}
export interface CustomerProfile {
    customerType: CustomerType;
    contacts: Array<ContactPerson>;
    address: string;
    companyName: string;
    phoneNumber: string;
    customerCode: string;
}
export interface CompanyDetails {
    name: string;
    contactPerson: string;
    address: string;
    phoneNumber: string;
}
export interface Expense {
    billImage?: ExternalBlob;
    createdAt: Time;
    description: string;
    amount: bigint;
}
export interface Payment {
    createdAt: Time;
    paymentMode: Variant_cash_online;
    amount: bigint;
}
export interface SupplierProfile {
    contacts: Array<ContactPerson>;
    supplierCode: string;
    companyName: string;
}
export interface PurchaseLineItem {
    retail: bigint;
    rate: bigint;
    retailPercentage: bigint;
    productName: string;
    totalAmount: bigint;
    quantity: bigint;
    wholesalePercentage: bigint;
    wholesale: bigint;
}
export interface Estimate {
    createdAt: Time;
    internalNumber: bigint;
    amount: bigint;
    customerCode: string;
}
export interface ContactPerson {
    name: string;
    phoneNumber: string;
}
export interface PurchaseOrder {
    lineItems: Array<PurchaseLineItem>;
    supplierCode: string;
    receivedQuantity: bigint;
    pendingQuantity: bigint;
    orderedQuantity: bigint;
    products: Array<ProductInventory>;
}
export interface Billing {
    customerType: CustomerType;
    lineItems: Array<BillingLineItem>;
    createdAt: Time;
    totalAmount: bigint;
    customerCode: string;
}
export interface UserProfile {
    name: string;
    role: string;
    department?: string;
}
export interface ProductInventory {
    sellPricing: ProductPricing;
    unit: string;
    productName: string;
    quantity: bigint;
}
export enum CustomerType {
    wholesaler = "wholesaler",
    retailer = "retailer"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_cash_online {
    cash = "cash",
    online = "online"
}
export interface backendInterface {
    addCompany(details: CompanyDetails): Promise<void>;
    addCustomer(profile: CustomerProfile): Promise<string>;
    addExpense(expense: Expense): Promise<void>;
    addPayment(payment: Payment): Promise<void>;
    addProductToDepot(product: ProductInventory): Promise<void>;
    addSupplier(profile: SupplierProfile): Promise<string>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    calculateProfitPercentage(purchasePrice: bigint, salesPrice: bigint): Promise<number>;
    createBilling(billing: Billing): Promise<void>;
    createEstimate(customerCode: string, amount: bigint): Promise<bigint>;
    createPurchaseOrder(order: PurchaseOrder): Promise<void>;
    deleteBilling(customerCode: string): Promise<void>;
    deleteCustomer(customerCode: string): Promise<void>;
    deletePayment(paymentKey: string): Promise<void>;
    deleteProduct(productName: string): Promise<void>;
    deletePurchaseOrder(supplierCode: string): Promise<void>;
    deleteRetailEntry(expenseDescription: string): Promise<void>;
    deleteSupplier(supplierCode: string): Promise<void>;
    getAllBillings(): Promise<Array<Billing>>;
    getAllCustomers(): Promise<Array<CustomerProfile>>;
    getAllExpenses(): Promise<Array<Expense>>;
    getAllPayments(): Promise<Array<Payment>>;
    getAllPurchaseOrders(): Promise<Array<PurchaseOrder>>;
    getAllSuppliers(): Promise<Array<SupplierProfile>>;
    getBilling(customerCode: string): Promise<Billing | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCompany(name: string): Promise<CompanyDetails | null>;
    getCustomer(code: string): Promise<CustomerProfile | null>;
    getDepotInventory(): Promise<Array<ProductInventory>>;
    getEstimate(estimateNumber: bigint): Promise<Estimate | null>;
    getExpense(description: string): Promise<Expense | null>;
    getPayment(amount: string): Promise<Payment | null>;
    getPurchaseOrder(supplierCode: string): Promise<PurchaseOrder | null>;
    getSupplier(code: string): Promise<SupplierProfile | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateBilling(customerCode: string, updatedBilling: Billing): Promise<void>;
    updateCustomer(customerCode: string, updatedProfile: CustomerProfile): Promise<void>;
    updatePayment(paymentKey: string, updatedPayment: Payment): Promise<void>;
    updateProduct(productName: string, updatedProduct: ProductInventory): Promise<void>;
    updatePurchaseOrder(supplierCode: string, updatedOrder: PurchaseOrder): Promise<void>;
    updateRetailEntry(expenseDescription: string, updatedExpense: Expense): Promise<void>;
    updateSupplier(supplierCode: string, updatedProfile: SupplierProfile): Promise<void>;
    uploadBillImage(image: ExternalBlob): Promise<ExternalBlob>;
}
