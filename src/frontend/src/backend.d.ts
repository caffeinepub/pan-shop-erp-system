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
export interface UserProfile {
    name: string;
    role: string;
    department?: string;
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
export interface SupplierProfile {
    contacts: Array<ContactPerson>;
    supplierCode: string;
    companyName: string;
}
export interface PurchaseLineItem {
    wholesaleAmount: bigint;
    retailPrice: bigint;
    rate: bigint;
    retailMarginAmount: number;
    retailPercentage: bigint;
    wholesaleMarginAmount: number;
    productName: string;
    totalAmount: bigint;
    quantity: bigint;
    wholesalePercentage: bigint;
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
    paidAmount: number;
    pendingAmount: number;
    previousBalance: number;
    customerCode: string;
}
export interface RetailEntry {
    billImage?: ExternalBlob;
    date: bigint;
    createdAt: Time;
    description: string;
    amount: bigint;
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
export interface backendInterface {
    addCompany(details: CompanyDetails): Promise<void>;
    addCustomer(profile: CustomerProfile): Promise<string>;
    addProductToDepot(product: ProductInventory): Promise<void>;
    addRetailEntry(entry: RetailEntry): Promise<void>;
    addSupplier(profile: SupplierProfile): Promise<string>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    calculateProfitPercentage(purchasePrice: bigint, salesPrice: bigint): Promise<number>;
    createBilling(billing: Billing): Promise<{
        paidAmount: number;
        previousBalance: number;
    }>;
    createEstimate(customerCode: string, amount: bigint): Promise<bigint>;
    createPurchaseOrder(order: PurchaseOrder): Promise<void>;
    deleteBilling(customerCode: string): Promise<void>;
    deleteCustomer(customerCode: string): Promise<void>;
    deleteProduct(productName: string): Promise<void>;
    deletePurchaseOrder(supplierCode: string): Promise<void>;
    deleteRetailEntry(entryId: string): Promise<void>;
    deleteSupplier(supplierCode: string): Promise<void>;
    getAllBillings(): Promise<Array<Billing>>;
    getAllCustomers(): Promise<Array<CustomerProfile>>;
    getAllPurchaseOrders(): Promise<Array<PurchaseOrder>>;
    getAllRetailEntries(): Promise<Array<RetailEntry>>;
    getAllSuppliers(): Promise<Array<SupplierProfile>>;
    getBilling(customerCode: string): Promise<Billing | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCompany(name: string): Promise<CompanyDetails | null>;
    getCustomer(code: string): Promise<CustomerProfile | null>;
    getCustomerPendingBalance(customerCode: string): Promise<number>;
    getDepotInventory(): Promise<Array<ProductInventory>>;
    getEstimate(estimateNumber: bigint): Promise<Estimate | null>;
    getPurchaseOrder(supplierCode: string): Promise<PurchaseOrder | null>;
    getRetailEntry(entryId: string): Promise<RetailEntry | null>;
    getSupplier(code: string): Promise<SupplierProfile | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateBilling(customerCode: string, updatedBilling: Billing): Promise<void>;
    updateCustomer(customerCode: string, updatedProfile: CustomerProfile): Promise<void>;
    updateProduct(productName: string, updatedProduct: ProductInventory): Promise<void>;
    updatePurchaseOrder(supplierCode: string, updatedOrder: PurchaseOrder): Promise<void>;
    updateRetailEntry(entryId: string, updatedEntry: RetailEntry): Promise<void>;
    updateSupplier(supplierCode: string, updatedProfile: SupplierProfile): Promise<void>;
    uploadBillImage(image: ExternalBlob): Promise<ExternalBlob>;
}
