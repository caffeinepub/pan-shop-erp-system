# Specification

## Summary
**Goal:** Fix dialog backdrop overlay issues and add edit/remove functionality across all modules in the Pan Shop ERP application.

**Planned changes:**
- Implement complete dark backdrop overlay for all dialog components to prevent UI mixing with background content
- Add edit and remove action buttons to Customers module with CustomerFormDialog integration
- Add edit and remove action buttons to Suppliers module with SupplierFormDialog integration
- Add edit and remove action buttons to Purchase module with PurchaseOrderDialog integration
- Add edit and remove action buttons to Depot module with AddProductDialog integration
- Add edit and remove action buttons to Billing module with BillingFormDialog integration
- Add edit and remove action buttons to Payments module with PaymentDialog integration
- Add edit and remove action buttons to Retail Account module for income and expense entries with RetailEntryDialog integration
- Ensure Company Details form properly saves updates and displays success feedback
- Implement backend delete operations (deleteCustomer, deleteSupplier, deletePurchaseOrder, deleteProduct, deleteBilling, deletePayment, deleteRetailEntry) in main.mo
- Implement backend update operations (updateCustomer, updateSupplier, updatePurchaseOrder, updateProduct, updateBilling, updatePayment, updateRetailEntry) in main.mo
- Create React Query mutation hooks for all delete operations in useQueries.ts
- Create React Query mutation hooks for all update operations in useQueries.ts

**User-visible outcome:** Users can now edit and delete records across all modules (Customers, Suppliers, Purchase Orders, Depot, Billing, Payments, Retail Account). All dialog popups display with a complete dark backdrop that fully hides background content, eliminating UI mixing issues.
