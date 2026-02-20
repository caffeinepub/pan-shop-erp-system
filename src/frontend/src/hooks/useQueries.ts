import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type {
  UserProfile,
  CompanyDetails,
  CustomerProfile,
  SupplierProfile,
  ProductInventory,
  PurchaseOrder,
  Billing,
  Payment,
  Expense,
} from '../backend';
import { toast } from 'sonner';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save profile: ${error.message}`);
    },
  });
}

// Company Queries
export function useGetCompany(name: string) {
  const { actor, isFetching } = useActor();

  return useQuery<CompanyDetails | null>({
    queryKey: ['company', name],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCompany(name);
    },
    enabled: !!actor && !isFetching && !!name,
  });
}

export function useAddCompany() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (details: CompanyDetails) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addCompany(details);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Company details saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save company details: ${error.message}`);
    },
  });
}

// Customer queries
export function useGetAllCustomers() {
  const { actor, isFetching } = useActor();

  return useQuery<CustomerProfile[]>({
    queryKey: ['customers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCustomers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCustomer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: CustomerProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addCustomer(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Customer added successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to add customer: ${error.message}`);
    },
  });
}

export function useUpdateCustomer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ customerCode, profile }: { customerCode: string; profile: CustomerProfile }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateCustomer(customerCode, profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Customer updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update customer: ${error.message}`);
    },
  });
}

export function useDeleteCustomer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (customerCode: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteCustomer(customerCode);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Customer deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete customer: ${error.message}`);
    },
  });
}

// Supplier queries
export function useGetAllSuppliers() {
  const { actor, isFetching } = useActor();

  return useQuery<SupplierProfile[]>({
    queryKey: ['suppliers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSuppliers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddSupplier() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: SupplierProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addSupplier(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      toast.success('Supplier added successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to add supplier: ${error.message}`);
    },
  });
}

export function useUpdateSupplier() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ supplierCode, profile }: { supplierCode: string; profile: SupplierProfile }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateSupplier(supplierCode, profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      toast.success('Supplier updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update supplier: ${error.message}`);
    },
  });
}

export function useDeleteSupplier() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (supplierCode: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteSupplier(supplierCode);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      toast.success('Supplier deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete supplier: ${error.message}`);
    },
  });
}

// Depot queries
export function useGetDepotInventory() {
  const { actor, isFetching } = useActor();

  return useQuery<ProductInventory[]>({
    queryKey: ['depotInventory'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getDepotInventory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddProductToDepot() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (product: ProductInventory) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addProductToDepot(product);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['depotInventory'] });
      toast.success('Product added to depot successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to add product: ${error.message}`);
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productName, product }: { productName: string; product: ProductInventory }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProduct(productName, product);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['depotInventory'] });
      toast.success('Product updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update product: ${error.message}`);
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productName: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteProduct(productName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['depotInventory'] });
      toast.success('Product deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete product: ${error.message}`);
    },
  });
}

// Purchase Order queries
export function useGetAllPurchaseOrders() {
  const { actor, isFetching } = useActor();

  return useQuery<PurchaseOrder[]>({
    queryKey: ['purchaseOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPurchaseOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreatePurchaseOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (order: PurchaseOrder) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createPurchaseOrder(order);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
      toast.success('Purchase order created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create purchase order: ${error.message}`);
    },
  });
}

export function useUpdatePurchaseOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ supplierCode, order }: { supplierCode: string; order: PurchaseOrder }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updatePurchaseOrder(supplierCode, order);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
      toast.success('Purchase order updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update purchase order: ${error.message}`);
    },
  });
}

export function useDeletePurchaseOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (supplierCode: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deletePurchaseOrder(supplierCode);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
      toast.success('Purchase order deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete purchase order: ${error.message}`);
    },
  });
}

// Billing queries
export function useGetAllBillings() {
  const { actor, isFetching } = useActor();

  return useQuery<Billing[]>({
    queryKey: ['billings'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBillings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateBilling() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (billing: Billing) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createBilling(billing);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billings'] });
      toast.success('Billing created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create billing: ${error.message}`);
    },
  });
}

export function useUpdateBilling() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ customerCode, billing }: { customerCode: string; billing: Billing }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateBilling(customerCode, billing);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billings'] });
      toast.success('Billing updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update billing: ${error.message}`);
    },
  });
}

export function useDeleteBilling() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (customerCode: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteBilling(customerCode);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billings'] });
      toast.success('Billing deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete billing: ${error.message}`);
    },
  });
}

// Payment queries
export function useGetAllPayments() {
  const { actor, isFetching } = useActor();

  return useQuery<Payment[]>({
    queryKey: ['payments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPayments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddPayment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payment: Payment) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addPayment(payment);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment added successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to add payment: ${error.message}`);
    },
  });
}

export function useUpdatePayment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ paymentKey, payment }: { paymentKey: string; payment: Payment }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updatePayment(paymentKey, payment);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update payment: ${error.message}`);
    },
  });
}

export function useDeletePayment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (paymentKey: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deletePayment(paymentKey);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete payment: ${error.message}`);
    },
  });
}

// Retail Account (Expense) queries
export function useGetAllExpenses() {
  const { actor, isFetching } = useActor();

  return useQuery<Expense[]>({
    queryKey: ['expenses'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllExpenses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddExpense() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (expense: Expense) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addExpense(expense);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast.success('Entry added successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to add entry: ${error.message}`);
    },
  });
}

export function useUpdateRetailEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ expenseDescription, expense }: { expenseDescription: string; expense: Expense }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateRetailEntry(expenseDescription, expense);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast.success('Entry updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update entry: ${error.message}`);
    },
  });
}

export function useDeleteRetailEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (expenseDescription: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteRetailEntry(expenseDescription);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast.success('Entry deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete entry: ${error.message}`);
    },
  });
}
