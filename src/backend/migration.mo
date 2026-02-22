import Map "mo:core/Map";
import Storage "blob-storage/Storage";

module {
  type OldRetailEntry = {
    description : Text;
    amount : Nat;
    billImage : ?Storage.ExternalBlob;
    createdAt : Int;
  };

  type OldActor = {
    expenses : Map.Map<Text, OldRetailEntry>;
  };

  type NewRetailEntry = {
    description : Text;
    amount : Nat;
    billImage : ?Storage.ExternalBlob;
    createdAt : Int;
    date : Int;
  };

  type NewActor = {
    retailEntries : Map.Map<Text, NewRetailEntry>;
  };

  public func run(old : OldActor) : NewActor {
    let newRetailEntries = old.expenses.map<Text, OldRetailEntry, NewRetailEntry>(
      func(_desc, oldEntry) {
        { oldEntry with date = 0 };
      }
    );
    { retailEntries = newRetailEntries };
  };
};
