import Map "mo:core/Map";
import Set "mo:core/Set";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  // Types
  type UserId = Principal;

  // Profile types
  type Profile = {
    username : Text;
    bio : Text;
    photoGallery : [Text];
  };

  // Room types
  type Room = {
    id : Nat;
    name : Text;
    roomType : RoomType;
    creator : UserId;
    members : Set.Set<UserId>;
  };

  type RoomView = {
    id : Nat;
    name : Text;
    roomType : RoomType;
    creator : UserId;
  };

  // Message types
  type Message = {
    id : Nat;
    sender : UserId;
    content : Text;
    roomId : Nat;
    messageType : MessageType;
  };

  type MessageType = {
    #UserMessage;
    #SystemMessage;
    #Action;
  };

  // Old Command type (before adding Notif)
  type OldCommand = {
    #Me : Text;
    #Kick : UserId;
    #KataKataRandom;
  };

  // New Command type (with Notif variant)
  type NewCommand = {
    #Me : Text;
    #Kick : UserId;
    #KataKataRandom;
    #Notif : Text;
  };

  // Room type enum
  type RoomType = {
    #Public;
    #Private;
  };

  // Old actor type
  type OldActor = {
    profiles : Map.Map<UserId, Profile>;
    rooms : Map.Map<Nat, Room>;
    messages : Map.Map<Nat, [Message]>;
    memberships : Map.Map<UserId, Set.Set<Nat>>;
    quotes : Map.Map<Nat, Text>;
    nextRoomId : Nat;
    nextQuoteId : Nat;
    nextMessageId : Nat;
  };

  // New actor type (with extended Command and unchanged other types)
  type NewActor = {
    profiles : Map.Map<UserId, Profile>;
    rooms : Map.Map<Nat, Room>;
    messages : Map.Map<Nat, [Message]>;
    memberships : Map.Map<UserId, Set.Set<Nat>>;
    quotes : Map.Map<Nat, Text>;
    nextRoomId : Nat;
    nextQuoteId : Nat;
    nextMessageId : Nat;
  };

  // Migration function
  public func run(old : OldActor) : NewActor {
    {
      profiles = old.profiles;
      rooms = old.rooms;
      messages = old.messages;
      memberships = old.memberships;
      quotes = old.quotes;
      nextRoomId = old.nextRoomId;
      nextQuoteId = old.nextQuoteId;
      nextMessageId = old.nextMessageId;
    };
  };
};
