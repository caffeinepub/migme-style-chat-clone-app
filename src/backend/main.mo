import Nat "mo:core/Nat";
import Set "mo:core/Set";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Migration "migration";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

// Specify migration via with clause
(with migration = Migration.run)
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  type UserId = Principal;

  // Profile types
  type Profile = {
    username : Text;
    bio : Text;
    photoGallery : [Text];
  };

  public type UserProfile = {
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

  // Command type
  type Command = {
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

  // Persistent storage
  let profiles = Map.empty<UserId, Profile>();
  let rooms = Map.empty<Nat, Room>();
  let messages = Map.empty<Nat, [Message]>();
  let memberships = Map.empty<UserId, Set.Set<Nat>>();
  let quotes = Map.empty<Nat, Text>();

  // Next Id counters
  var nextRoomId = 1;
  var nextQuoteId = 100;
  var nextMessageId = 1;

  module Room {
    public func compare(room1 : Room, room2 : Room) : Order.Order {
      Nat.compare(room1.id, room2.id);
    };
  };

  module RoomType {
    public func compare(type1 : RoomType, type2 : RoomType) : Order.Order {
      switch (type1, type2) {
        case (#Private, #Public) { #less };
        case (#Public, #Private) { #greater };
        case (_) { #equal };
      };
    };
  };

  func hasUsername(username : Text) : Bool {
    for (profile in profiles.values().toArray().values()) {
      if (profile.username == username) { return true };
    };
    false;
  };

  // User system
  public shared ({ caller }) func register(username : Text, bio : Text) : async Profile {
    if (hasUsername(username)) {
      Runtime.trap("Username already exists.");
    };
    let profile : Profile = {
      username;
      bio;
      photoGallery = [];
    };
    profiles.add(caller, profile);
    profile;
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    switch (profiles.get(caller)) {
      case (null) { null };
      case (?profile) {
        ?{
          username = profile.username;
          bio = profile.bio;
          photoGallery = profile.photoGallery;
        };
      };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    switch (profiles.get(user)) {
      case (null) { null };
      case (?profile) {
        ?{
          username = profile.username;
          bio = profile.bio;
          photoGallery = profile.photoGallery;
        };
      };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let updatedProfile : Profile = {
      username = profile.username;
      bio = profile.bio;
      photoGallery = profile.photoGallery;
    };
    profiles.add(caller, updatedProfile);
  };

  public shared ({ caller }) func updateBio(newBio : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Only registered users can update their bio");
    };
    let profile = switch (profiles.get(caller)) {
      case (null) { Runtime.trap("User does not exist.") };
      case (?profile) { profile };
    };
    let updatedProfile = {
      profile with
      bio = newBio;
    };
    profiles.add(caller, updatedProfile);
  };

  public shared ({ caller }) func addPhoto(photoUrl : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Only registered users can add a photo.");
    };
    let profile = switch (profiles.get(caller)) {
      case (null) { Runtime.trap("User does not exist.") };
      case (?profile) { profile };
    };
    let updatedPhotos = profile.photoGallery.concat([photoUrl]);
    let updatedProfile = {
      profile with
      photoGallery = updatedPhotos;
    };
    profiles.add(caller, updatedProfile);
  };

  public query ({ caller }) func isRegistered(userId : UserId) : async Bool {
    // Anyone can check if a user is registered
    profiles.containsKey(userId);
  };

  public query ({ caller }) func getProfile(userId : UserId) : async Profile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Only registered users can view profiles.");
    };
    switch (profiles.get(userId)) {
      case (null) { Runtime.trap("User does not exist.") };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getAllProfiles() : async [Profile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    profiles.values().toArray();
  };

  // Chat room system
  public shared ({ caller }) func createRoom(name : Text, roomType : RoomType) : async RoomView {
    validateUserRegistered(caller);

    let roomId = nextRoomId;
    nextRoomId += 1;

    let initialMembers = Set.singleton(caller);

    let room : Room = {
      id = roomId;
      name;
      roomType;
      creator = caller;
      members = initialMembers;
    };

    rooms.add(roomId, room);

    let userRooms = switch (memberships.get(caller)) {
      case (null) { Set.singleton<Nat>(roomId) };
      case (?userRooms) {
        userRooms.add(roomId);
        userRooms;
      };
    };
    memberships.add(caller, userRooms);

    {
      id = room.id;
      name = room.name;
      roomType = room.roomType;
      creator = room.creator;
    };
  };

  public shared ({ caller }) func joinRoom(roomId : Nat) : async () {
    validateUserRegistered(caller);

    let room = switch (rooms.get(roomId)) {
      case (null) { Runtime.trap("Room does not exist.") };
      case (?room) { room };
    };

    if (not room.members.contains(caller)) {
      room.members.add(caller);

      let userRooms = switch (memberships.get(caller)) {
        case (null) { Set.singleton<Nat>(roomId) };
        case (?userRooms) {
          if (not userRooms.contains(roomId)) {
            userRooms.add(roomId);
          };
          userRooms;
        };
      };
      memberships.add(caller, userRooms);

      rooms.add(roomId, room);
    };
  };

  public query ({ caller }) func getRoom(roomId : Nat) : async RoomView {
    let room = switch (rooms.get(roomId)) {
      case (null) { Runtime.trap("This room does not exist.") };
      case (?room) { room };
    };

    {
      id = room.id;
      name = room.name;
      roomType = room.roomType;
      creator = room.creator;
    };
  };

  public query ({ caller }) func getAllRooms() : async [RoomView] {
    rooms.values().toArray().map(
      func(room) {
        {
          id = room.id;
          name = room.name;
          roomType = room.roomType;
          creator = room.creator;
        };
      }
    );
  };

  public query ({ caller }) func getRoomsByType(roomType : RoomType) : async [RoomView] {
    rooms.values().toArray().filter(
      func(room) {
        RoomType.compare(room.roomType, roomType) == #equal
      }
    ).map(
      func(room) {
        {
          id = room.id;
          name = room.name;
          roomType = room.roomType;
          creator = room.creator;
        };
      }
    );
  };

  public query ({ caller }) func getUserRooms(userId : UserId) : async [RoomView] {
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own rooms");
    };

    switch (memberships.get(userId)) {
      case (null) { [] };
      case (?userRoomIds) {
        let userRoomIdsArray = userRoomIds.values().toArray();
        rooms.values().toArray().filter(
          func(room) {
            for (userRoomId in userRoomIdsArray.values()) {
              if (room.id == userRoomId) { return true };
            };
            false;
          }
        ).map(
            func(room) {
              {
                id = room.id;
                name = room.name;
                roomType = room.roomType;
                creator = room.creator;
              };
            }
          );
      };
    };
  };

  // Messaging system
  public shared ({ caller }) func sendMessage(roomId : Nat, content : Text) : async Message {
    validateRoomMembership(caller, roomId);
    validateUserRegistered(caller);

    let messageId = nextMessageId;
    nextMessageId += 1;

    let message : Message = {
      id = messageId;
      sender = caller;
      content;
      roomId;
      messageType = #UserMessage;
    };

    let roomMessages = switch (messages.get(roomId)) {
      case (null) { [message] };
      case (?msgs) { msgs.concat([message]) };
    };
    messages.add(roomId, roomMessages);

    message;
  };

  public shared ({ caller }) func sendSystemMessage(roomId : Nat, content : Text, messageType : MessageType) : async Message {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can send system messages");
    };
    validateRoomExists(roomId);

    let messageId = nextMessageId;
    nextMessageId += 1;

    let message : Message = {
      id = messageId;
      sender = caller;
      content;
      roomId;
      messageType;
    };

    let roomMessages = switch (messages.get(roomId)) {
      case (null) { [message] };
      case (?msgs) { msgs.concat([message]) };
    };
    messages.add(roomId, roomMessages);

    message;
  };

  public query ({ caller }) func getMessageHistory(roomId : Nat) : async [Message] {
    switch (messages.get(roomId)) {
      case (null) { [] };
      case (?roomMessages) { roomMessages };
    };
  };

  // Command parser
  public shared ({ caller }) func parseCommand(commandStr : Text) : async ?Command {
    if (commandStr.startsWith(#text("/me "))) {
      ?#Me(commandStr.trimStart(#char '/').trimStart(#char 'm').trimStart(#char 'e').trimStart(#char ' '));
    } else if (commandStr.startsWith(#text("/kick "))) {
      null;
    } else if (commandStr.startsWith(#text("/notif "))) {
      let content = commandStr.trimStart(#char '/').trimStart(#char 'n').trimStart(#char 'o').trimStart(#char 't').trimStart(#char 'i').trimStart(#char 'f').trimStart(#char ' ');
      if (content == "") {
        Runtime.trap("Content must not be empty.");
      };
      ?#Notif(content);
    } else {
      null;
    };
  };

  public shared ({ caller }) func executeCommand(command : Command, roomId : Nat) : async Message {
    validateUserRegistered(caller);
    validateRoomExists(roomId);

    switch (command) {
      case (#KataKataRandom) {
        await sendRandomQuote(roomId);
      };
      case (#Notif(content)) {
        let room = switch (rooms.get(roomId)) {
          case (null) { Runtime.trap("Room does not exist.") };
          case (?room) { room };
        };

        if (caller != room.creator) {
          Runtime.trap("Only room admin can send notifications.");
        };

        let messageId = nextMessageId;
        nextMessageId += 1;

        let message : Message = {
          id = messageId;
          sender = Principal.fromText("2vxsx-fae");
          content = "🔔 Announcement: " # content;
          roomId;
          messageType = #SystemMessage;
        };

        let roomMessages = switch (messages.get(roomId)) {
          case (null) { [message] };
          case (?msgs) { msgs.concat([message]) };
        };
        messages.add(roomId, roomMessages);

        message;
      };
      case (_) {
        Runtime.trap("Command not implemented.");
      };
    };
  };

  public shared ({ caller }) func sendRandomQuote(roomId : Nat) : async Message {
    validateUserRegistered(caller);

    switch (rooms.get(roomId)) {
      case (null) {
        Runtime.trap("Room does not exist. ");
      };
      case (?_) {
        let totalQuotes = quotes.size();
        if (totalQuotes == 0) {
          Runtime.trap("No quotes available. ");
        };

        let randomIndex = totalQuotes / 2;
        let selectedQuote = switch (quotes.get(randomIndex)) {
          case (null) { "Motivasi adalah kunci sukses!" };
          case (?quote) { quote };
        };

        createSystemMessage(roomId, selectedQuote);
      };
    };
  };

  func createSystemMessage(roomId : Nat, content : Text) : Message {
    let messageId = nextMessageId;
    nextMessageId += 1;

    let message : Message = {
      id = messageId;
      sender = Principal.fromText("2vxsx-fae");
      content;
      roomId;
      messageType = #SystemMessage;
    };

    let roomMessages = switch (messages.get(roomId)) {
      case (null) { [message] };
      case (?msgs) { msgs.concat([message]) };
    };
    messages.add(roomId, roomMessages);

    message;
  };

  // Validators
  func validateRoomMembership(userId : UserId, roomId : Nat) : () {
    switch (rooms.get(roomId)) {
      case (null) { Runtime.trap("This room does not exist.") };
      case (?room) {
        if (not room.members.contains(userId)) {
          Runtime.trap("You are not a member of this room.");
        };
      };
    };
  };

  func validateUserRegistered(userId : UserId) : () {
    if (not profiles.containsKey(userId)) {
      Runtime.trap("You must be a registered user to perform this action.");
    };
  };

  func validateRoomExists(roomId : Nat) : () {
    if (not rooms.containsKey(roomId)) {
      Runtime.trap("Room does not exist.");
    };
  };

  // Quote management
  public query ({ caller }) func getQuote(quoteId : Nat) : async Text {
    switch (quotes.get(quoteId)) {
      case (null) { Runtime.trap("Quote does not exist.") };
      case (?quote) { quote };
    };
  };

  public query ({ caller }) func getQuotesForRange(rangeFrom : Nat, rangeTo : Nat) : async [Text] {
    let allQuotes = quotes.values().toArray();
    var filteredQuotes : [Text] = [];
    var index = 0;
    for (quote in allQuotes.values()) {
      if (index >= rangeFrom and index < rangeTo) {
        filteredQuotes := filteredQuotes.concat([quote]);
      };
      index += 1;
    };
    filteredQuotes;
  };

  public query ({ caller }) func getAllQuotes() : async [Text] {
    quotes.values().toArray();
  };
};
