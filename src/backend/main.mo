import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Float "mo:core/Float";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Migration "migration";

(with migration = Migration.run)
actor {
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type UserProfile = {
    name : Text;
    role : Text;
    department : ?Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type CompanyDetails = {
    name : Text;
    address : Text;
    phoneNumber : Text;
    contactPerson : Text;
  };

  let companyDetails = Map.empty<Text, CompanyDetails>();

  type ContactPerson = {
    name : Text;
    phoneNumber : Text;
  };

  public type CustomerType = {
    #wholesaler;
    #retailer;
  };

  public type CustomerProfile = {
    companyName : Text;
    customerCode : Text;
    address : Text;
    phoneNumber : Text;
    contacts : [ContactPerson];
    customerType : CustomerType;
  };

  let customers = Map.empty<Text, CustomerProfile>();
  var nextCustomerNumber = 1;

  public type SupplierProfile = {
    companyName : Text;
    supplierCode : Text;
    contacts : [ContactPerson];
  };

  let suppliers = Map.empty<Text, SupplierProfile>();
  var nextSupplierNumber = 1;

  type Estimate = {
    internalNumber : Nat;
    customerCode : Text;
    amount : Nat;
    createdAt : Time.Time;
  };

  let estimates = Map.empty<Nat, Estimate>();
  var nextEstimateNumber = 1;

  public type ProductPricing = {
    purchasePrice : Nat;
    salesPrice : Nat;
    wholesalePrice : Nat;
    retailPrice : Nat;
    profitPercentage : Float;
  };

  public type ProductInventory = {
    productName : Text;
    quantity : Nat;
    unit : Text;
    sellPricing : ProductPricing;
  };

  let depot = List.empty<ProductInventory>();

  public type PurchaseLineItem = {
    productName : Text;
    quantity : Nat;
    rate : Nat;
    totalAmount : Nat;
    wholesaleAmount : Nat;
    wholesalePercentage : Nat;
    wholesaleMarginAmount : Float;
    retailPrice : Nat;
    retailPercentage : Nat;
    retailMarginAmount : Float;
  };

  public type PurchaseOrder = {
    supplierCode : Text;
    orderedQuantity : Nat;
    receivedQuantity : Nat;
    pendingQuantity : Nat;
    products : [ProductInventory];
    lineItems : [PurchaseLineItem];
  };

  public type BillingLineItem = {
    productName : Text;
    quantity : Nat;
    rate : Nat;
    totalAmount : Nat;
  };

  public type Billing = {
    customerCode : Text;
    customerType : CustomerType;
    lineItems : [BillingLineItem];
    totalAmount : Nat;
    paidAmount : Float;
    pendingAmount : Float;
    previousBalance : Float;
    createdAt : Time.Time;
  };

  let purchases = Map.empty<Text, PurchaseOrder>();
  let billings = Map.empty<Text, Billing>();

  public type RetailEntry = {
    description : Text;
    amount : Nat;
    billImage : ?Storage.ExternalBlob;
    createdAt : Time.Time;
    date : Int;
  };

  let retailEntries = Map.empty<Text, RetailEntry>();

  module ProductInventory {
    public func compareByQuantity(p1 : ProductInventory, p2 : ProductInventory) : Order.Order {
      Nat.compare(p1.quantity, p2.quantity);
    };
  };

  public shared ({ caller }) func addCompany(details : CompanyDetails) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add companies");
    };
    companyDetails.add(details.name, details);
  };

  public query ({ caller }) func getCompany(name : Text) : async ?CompanyDetails {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view company details");
    };
    companyDetails.get(name);
  };

  public shared ({ caller }) func addCustomer(profile : CustomerProfile) : async Text {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add customers");
    };

    let customerCode = "CUST" # nextCustomerNumber.toText();
    let updatedProfile : CustomerProfile = {
      profile with
      customerCode;
    };

    customers.add(customerCode, updatedProfile);
    nextCustomerNumber += 1;
    customerCode;
  };

  public query ({ caller }) func getCustomer(code : Text) : async ?CustomerProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view customer details");
    };
    customers.get(code);
  };

  public query ({ caller }) func getAllCustomers() : async [CustomerProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view customers");
    };
    customers.values().toArray();
  };

  public shared ({ caller }) func addSupplier(profile : SupplierProfile) : async Text {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add suppliers");
    };

    let supplierCode = "SUPP" # nextSupplierNumber.toText();
    let updatedProfile : SupplierProfile = {
      profile with
      supplierCode;
    };

    suppliers.add(supplierCode, updatedProfile);
    nextSupplierNumber += 1;
    supplierCode;
  };

  public query ({ caller }) func getSupplier(code : Text) : async ?SupplierProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view supplier details");
    };
    suppliers.get(code);
  };

  public query ({ caller }) func getAllSuppliers() : async [SupplierProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view suppliers");
    };
    suppliers.values().toArray();
  };

  public shared ({ caller }) func createEstimate(customerCode : Text, amount : Nat) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create estimates");
    };
    let estimate : Estimate = {
      internalNumber = nextEstimateNumber;
      customerCode;
      amount;
      createdAt = Time.now();
    };
    estimates.add(nextEstimateNumber, estimate);
    nextEstimateNumber += 1;
    estimate.internalNumber;
  };

  public query ({ caller }) func getEstimate(estimateNumber : Nat) : async ?Estimate {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view estimates");
    };
    estimates.get(estimateNumber);
  };

  public query ({ caller }) func calculateProfitPercentage(purchasePrice : Nat, salesPrice : Nat) : async Float {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can calculate profit");
    };
    if (purchasePrice == 0) {
      Runtime.trap("Purchase price cannot be zero");
    };
    ((salesPrice.toFloat() - purchasePrice.toFloat()) / purchasePrice.toFloat()) * 100.0;
  };

  public shared ({ caller }) func addProductToDepot(product : ProductInventory) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add to depot");
    };
    depot.add(product);
  };

  public query ({ caller }) func getDepotInventory() : async [ProductInventory] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view depot inventory");
    };
    depot.toArray().sort(ProductInventory.compareByQuantity);
  };

  public shared ({ caller }) func createPurchaseOrder(order : PurchaseOrder) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create purchase orders");
    };
    purchases.add(order.supplierCode, order);
  };

  public query ({ caller }) func getPurchaseOrder(supplierCode : Text) : async ?PurchaseOrder {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view purchase orders");
    };
    purchases.get(supplierCode);
  };

  public query ({ caller }) func getAllPurchaseOrders() : async [PurchaseOrder] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view purchase orders");
    };
    purchases.values().toArray();
  };

  public query ({ caller }) func getCustomerPendingBalance(customerCode : Text) : async Float {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view balances");
    };

    var totalPending : Float = 0.0;
    billings.forEach(
      func(_key, billing) {
        if (billing.customerCode == customerCode) {
          totalPending += billing.pendingAmount;
        };
      }
    );
    totalPending;
  };

  public shared ({ caller }) func createBilling(billing : Billing) : async {
    previousBalance : Float;
    paidAmount : Float;
  } {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create billings");
    };

    var previousBalance : Float = 0.0;
    billings.forEach(
      func(_key, bill) {
        if (bill.customerCode == billing.customerCode) {
          previousBalance += bill.pendingAmount;
        };
      }
    );

    let pendingAmount : Float = billing.totalAmount.toFloat() - billing.paidAmount;
    let completedBilling : Billing = {
      billing with
      pendingAmount;
      previousBalance;
    };
    billings.add(billing.customerCode, completedBilling);

    {
      previousBalance;
      paidAmount = billing.paidAmount;
    };
  };

  public query ({ caller }) func getBilling(customerCode : Text) : async ?Billing {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view billings");
    };
    billings.get(customerCode);
  };

  public query ({ caller }) func getAllBillings() : async [Billing] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view billings");
    };
    billings.values().toArray();
  };

  public query ({ caller }) func getRetailEntry(entryId : Text) : async ?RetailEntry {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view retail entries");
    };
    retailEntries.get(entryId);
  };

  public query ({ caller }) func getAllRetailEntries() : async [RetailEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view retail entries");
    };
    retailEntries.values().toArray();
  };

  public shared ({ caller }) func uploadBillImage(image : Storage.ExternalBlob) : async Storage.ExternalBlob {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload bill images");
    };
    image;
  };

  public shared ({ caller }) func addRetailEntry(entry : RetailEntry) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add retail entries");
    };

    let finalDate = if (entry.date == 0) {
      Time.now();
    } else {
      entry.date;
    };

    let entryWithDate = {
      entry with
      date = finalDate;
    };
    retailEntries.add(entry.description, entryWithDate);
  };

  public shared ({ caller }) func deleteCustomer(customerCode : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete customers");
    };

    switch (customers.get(customerCode)) {
      case (null) { Runtime.trap("No customer found with code " # customerCode) };
      case (?_) {
        customers.remove(customerCode);
      };
    };
  };

  public shared ({ caller }) func deleteSupplier(supplierCode : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete suppliers");
    };

    switch (suppliers.get(supplierCode)) {
      case (null) { Runtime.trap("No supplier found with code " # supplierCode) };
      case (?_) {
        suppliers.remove(supplierCode);
      };
    };
  };

  public shared ({ caller }) func deletePurchaseOrder(supplierCode : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete purchase orders");
    };

    switch (purchases.get(supplierCode)) {
      case (null) { Runtime.trap("No purchase order found with supplier code " # supplierCode) };
      case (?_) {
        purchases.remove(supplierCode);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(productName : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };

    let updatedDepot = depot.reverse().filter(
      func(product) {
        product.productName != productName;
      }
    );
    depot.clear();
    depot.addAll(updatedDepot.values());
  };

  public shared ({ caller }) func deleteBilling(customerCode : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete billings");
    };

    switch (billings.get(customerCode)) {
      case (null) { Runtime.trap("No billing found with customer code " # customerCode) };
      case (?_) {
        billings.remove(customerCode);
      };
    };
  };

  public shared ({ caller }) func deleteRetailEntry(entryId : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete retail entries");
    };

    switch (retailEntries.get(entryId)) {
      case (null) { Runtime.trap("No entry found with ID " # entryId) };
      case (?_) {
        retailEntries.remove(entryId);
      };
    };
  };

  public shared ({ caller }) func updateCustomer(customerCode : Text, updatedProfile : CustomerProfile) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update customers");
    };

    switch (customers.get(customerCode)) {
      case (null) { Runtime.trap("No customer found with code " # customerCode) };
      case (?existingProfile) {
        let newProfile = {
          updatedProfile with
          customerCode = existingProfile.customerCode;
        };
        customers.add(customerCode, newProfile);
      };
    };
  };

  public shared ({ caller }) func updateSupplier(supplierCode : Text, updatedProfile : SupplierProfile) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update suppliers");
    };

    switch (suppliers.get(supplierCode)) {
      case (null) { Runtime.trap("No supplier found with code " # supplierCode) };
      case (?existingProfile) {
        let newProfile = {
          updatedProfile with
          supplierCode = existingProfile.supplierCode;
        };
        suppliers.add(supplierCode, newProfile);
      };
    };
  };

  public shared ({ caller }) func updatePurchaseOrder(supplierCode : Text, updatedOrder : PurchaseOrder) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update purchase orders");
    };

    switch (purchases.get(supplierCode)) {
      case (null) { Runtime.trap("No purchase order found with supplier code " # supplierCode) };
      case (?_) {
        purchases.add(supplierCode, updatedOrder);
      };
    };
  };

  public shared ({ caller }) func updateProduct(productName : Text, updatedProduct : ProductInventory) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    let iterable = depot.reverse();
    let mapped = iterable.map<ProductInventory, ProductInventory>(
      func(product) {
        if (product.productName == productName) {
          updatedProduct;
        } else {
          product;
        };
      }
    );
    let updatedDepot = mapped.toArray();
    depot.clear();
    depot.addAll(updatedDepot.values());
  };

  public shared ({ caller }) func updateBilling(customerCode : Text, updatedBilling : Billing) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update billings");
    };

    switch (billings.get(customerCode)) {
      case (null) { Runtime.trap("No billing found with customer code " # customerCode) };
      case (?_) {
        billings.add(customerCode, updatedBilling);
      };
    };
  };

  public shared ({ caller }) func updateRetailEntry(entryId : Text, updatedEntry : RetailEntry) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update retail entries");
    };

    switch (retailEntries.get(entryId)) {
      case (null) { Runtime.trap("No entry found with ID " # entryId) };
      case (?_) {
        let finalDate = if (updatedEntry.date == 0) {
          Time.now();
        } else {
          updatedEntry.date;
        };

        let entryWithDate = {
          updatedEntry with
          date = finalDate;
        };
        retailEntries.add(entryId, entryWithDate);
      };
    };
  };
};
