import Array "mo:core/Array";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import Iter "mo:core/Iter";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Mixins for storage and authorization
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type PhoneNumber = Text;
  type GroupId = Nat;
  type MessageId = Nat;
  type StatusId = Nat;
  type MembershipTier = { #free; #pro; #god };
  type UserId = Principal;

  type Message = {
    id : MessageId;
    sender : Principal;
    content : Text;
    timestamp : Nat;
    deleted : Bool;
    attachment : ?Storage.ExternalBlob;
  };

  type GroupChat = {
    id : GroupId;
    name : Text;
    members : Set.Set<UserId>;
    admins : Set.Set<UserId>;
    messages : List.List<Message>;
  };

  type StatusPost = {
    id : StatusId;
    userId : UserId;
    content : Text;
    image : ?Storage.ExternalBlob;
    timestamp : Nat;
    expiresAt : Nat;
  };

  module StatusPost {
    public func compareByTimestamp(a : StatusPost, b : StatusPost) : Order.Order {
      Nat.compare(a.timestamp, b.timestamp);
    };
  };

  type Contact = {
    name : Text;
    phoneNumber : PhoneNumber;
  };

  type UserProfile = {
    displayName : Text;
    phoneNumber : PhoneNumber;
    avatar : ?Storage.ExternalBlob;
    membership : MembershipTier;
  };

  public type GroupChatView = {
    id : GroupId;
    name : Text;
    members : [UserId];
    admins : [UserId];
  };

  module Key {
    public func compare(a : (UserId, UserId), b : (UserId, UserId)) : Order.Order {
      switch (Principal.compare(a.0, b.0)) {
        case (#less) { #less };
        case (#greater) { #greater };
        case (#equal) { Principal.compare(a.1, b.1) };
      };
    };
  };

  let userProfiles = Map.empty<UserId, UserProfile>();
  let userContacts = Map.empty<UserId, List.List<Contact>>();
  let phoneToUserId = Map.empty<PhoneNumber, UserId>();

  let groupChats = Map.empty<GroupId, GroupChat>();
  let directMessages = Map.empty<(UserId, UserId), List.List<Message>>();
  let statusPosts = Map.empty<UserId, List.List<StatusPost>>();

  func getUserProfileInner(user : Principal) : ?UserProfile {
    userProfiles.get(user);
  };

  func getMembershipTier(user : Principal) : MembershipTier {
    switch (userProfiles.get(user)) {
      case (?profile) { profile.membership };
      case (null) { #free };
    };
  };

  func isProOrGod(user : Principal) : Bool {
    let tier = getMembershipTier(user);
    tier == #pro or tier == #god;
  };

  func isGod(user : Principal) : Bool {
    getMembershipTier(user) == #god;
  };

  func getDirectMessageKey(user1 : UserId, user2 : UserId) : (UserId, UserId) {
    if (Principal.compare(user1, user2) == #less) {
      (user1, user2);
    } else {
      (user2, user1);
    };
  };

  // CONTACT SYNCING

  public query ({ caller }) func matchAppUserContacts(phoneNumbers : [PhoneNumber]) : async [(UserId, Text)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can find contacts");
    };
    let matches = List.empty<(UserId, Text)>();

    for (number in phoneNumbers.values()) {
      switch (phoneToUserId.get(number)) {
        case (?userId) {
          // Don't return the caller themselves
          if (userId.notEqual(caller)) {
            switch (userProfiles.get(userId)) {
              case (?profile) {
                matches.add((userId, profile.displayName));
              };
              case (null) {};
            };
          };
        };
        case (null) {};
      };
    };
    matches.toArray();
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    getUserProfileInner(caller);
  };

  public query ({ caller }) func getUserProfile(user : UserId) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    getUserProfileInner(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    if (profile.phoneNumber != "") {
      phoneToUserId.add(profile.phoneNumber, caller);
    };

    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getContacts() : async [Contact] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view contacts");
    };
    switch (userContacts.get(caller)) {
      case (null) { [] };
      case (?contacts) { contacts.toArray() };
    };
  };

  public shared ({ caller }) func addContact(name : Text, phoneNumber : PhoneNumber) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add contacts");
    };
    let newContact = { name; phoneNumber };
    let contactList = switch (userContacts.get(caller)) {
      case (null) { List.empty<Contact>() };
      case (?contacts) { contacts };
    };
    contactList.add(newContact);
    userContacts.add(caller, contactList);
  };

  public shared ({ caller }) func sendMessage(receiver : UserId, content : Text, attachment : ?Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };
    let message : Message = {
      id = Time.now().toNat();
      sender = caller;
      content;
      timestamp = Time.now().toNat();
      deleted = false;
      attachment;
    };

    let key = getDirectMessageKey(caller, receiver);
    let messages = switch (directMessages.get(key)) {
      case (null) { List.empty<Message>() };
      case (?msgs) { msgs };
    };
    messages.add(message);
    directMessages.add(key, messages);
  };

  public query ({ caller }) func getMessagesWithUser(user : UserId) : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };
    let key = getDirectMessageKey(caller, user);
    switch (directMessages.get(key)) {
      case (null) { [] };
      case (?msgs) {
        msgs.toArray().filter(func(m) { not m.deleted });
      };
    };
  };

  public shared ({ caller }) func deleteMessage(user : UserId, messageId : MessageId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete messages");
    };
    let key = getDirectMessageKey(caller, user);
    switch (directMessages.get(key)) {
      case (null) { Runtime.trap("No messages found") };
      case (?msgs) {
        let updatedMessages = msgs.map<Message, Message>(
          func(m) {
            if (m.id == messageId and m.sender == caller) {
              {
                id = m.id;
                sender = m.sender;
                content = m.content;
                timestamp = m.timestamp;
                deleted = true;
                attachment = m.attachment;
              };
            } else {
              m;
            };
          },
        );
        directMessages.add(key, updatedMessages);
      };
    };
  };

  public shared ({ caller }) func createGroup(name : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create groups");
    };
    let groupId = Time.now().toNat();
    let members = Set.fromArray([caller]);
    let admins = Set.fromArray([caller]);
    let group : GroupChat = {
      id = groupId;
      name;
      members;
      admins;
      messages = List.empty<Message>();
    };
    groupChats.add(groupId, group);
    groupId;
  };

  public query ({ caller }) func getGroup(groupId : GroupId) : async ?GroupChatView {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view groups");
    };
    switch (groupChats.get(groupId)) {
      case (null) { null };
      case (?group) {
        if (not group.members.contains(caller)) {
          Runtime.trap("Unauthorized: Not a member of this group");
        };
        ?{
          id = group.id;
          name = group.name;
          members = group.members.toArray();
          admins = group.admins.toArray();
        };
      };
    };
  };

  public shared ({ caller }) func addGroupMember(groupId : GroupId, newMember : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add group members");
    };
    switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        if (not group.admins.contains(caller)) {
          Runtime.trap("Unauthorized: Only group admins can add members");
        };
        group.members.add(newMember);

        // God users automatically become admins
        if (isGod(newMember)) {
          group.admins.add(newMember);
        };
      };
    };
  };

  public shared ({ caller }) func removeGroupMember(groupId : GroupId, member : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove group members");
    };
    switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        if (not group.admins.contains(caller)) {
          Runtime.trap("Unauthorized: Only group admins can remove members");
        };
        group.members.remove(member);
        group.admins.remove(member);
      };
    };
  };

  public shared ({ caller }) func sendGroupMessage(groupId : GroupId, content : Text, attachment : ?Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send group messages");
    };
    let message : Message = {
      id = Time.now().toNat();
      sender = caller;
      content;
      timestamp = Time.now().toNat();
      deleted = false;
      attachment;
    };

    switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        if (not group.members.contains(caller)) {
          Runtime.trap("Unauthorized: Not a group member");
        };
        group.messages.add(message);
      };
    };
  };

  public query ({ caller }) func getGroupMessages(groupId : GroupId) : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view group messages");
    };
    switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        if (not group.members.contains(caller)) {
          Runtime.trap("Unauthorized: Not a group member");
        };
        group.messages.toArray().filter(func(m) { not m.deleted });
      };
    };
  };

  public shared ({ caller }) func deleteGroupMessage(groupId : GroupId, messageId : MessageId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete messages");
    };
    switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        if (not group.members.contains(caller)) {
          Runtime.trap("Unauthorized: Not a group member");
        };

        let updatedMessages = group.messages.map<Message, Message>(
          func(m) {
            if (m.id == messageId) {
              // User can delete their own message
              if (m.sender == caller) {
                return {
                  id = m.id;
                  sender = m.sender;
                  content = m.content;
                  timestamp = m.timestamp;
                  deleted = true;
                  attachment = m.attachment;
                };
              };
              // Pro users can delete non-admin messages
              if (isProOrGod(caller) and not group.admins.contains(m.sender)) {
                return {
                  id = m.id;
                  sender = m.sender;
                  content = m.content;
                  timestamp = m.timestamp;
                  deleted = true;
                  attachment = m.attachment;
                };
              };
              Runtime.trap("Unauthorized: Cannot delete this message");
            };
            m;
          },
        );
        let updatedGroup : GroupChat = {
          id = group.id;
          name = group.name;
          members = group.members;
          admins = group.admins;
          messages = updatedMessages;
        };
        groupChats.add(groupId, updatedGroup);
      };
    };
  };

  public shared ({ caller }) func postStatus(content : Text, image : ?Storage.ExternalBlob) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can post statuses");
    };
    let statusId = Time.now().toNat();
    let status : StatusPost = {
      id = statusId;
      userId = caller;
      content;
      image;
      timestamp = Time.now().toNat();
      expiresAt = Time.now().toNat() + 24 * 60 * 60 * 1_000_000_000;
    };

    let existingStatuses = switch (statusPosts.get(caller)) {
      case (null) { List.empty<StatusPost>() };
      case (?statuses) { statuses };
    };

    var allStatuses = existingStatuses.toArray();
    let validStatuses = allStatuses.filter(
      func(s) { s.expiresAt > Time.now().toNat() }
    );

    allStatuses := validStatuses.concat([status]);
    statusPosts.add(caller, List.fromArray<StatusPost>(allStatuses));
    statusId;
  };

  public query ({ caller }) func getRecentStatuses() : async [StatusPost] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view statuses");
    };
    let currentTime = Time.now().toNat();
    let allStatuses = List.empty<StatusPost>();

    // Get caller's contacts to filter statuses
    let callerContacts = switch (userContacts.get(caller)) {
      case (null) { Set.empty<UserId>() };
      case (?contacts) {
        let contactSet = Set.empty<UserId>();
        for (_ in contacts.values()) {
          // Note: We can't directly map phone numbers to users without additional data structure
          // For now, we'll show all statuses (as per typical social media behavior)
        };
        contactSet;
      };
    };

    for ((_, statusList) in statusPosts.entries()) {
      allStatuses.addAll(statusList.values());
    };

    let filtered = allStatuses.toArray().filter(
      func(s) { s.expiresAt > currentTime }
    );

    filtered.sort(StatusPost.compareByTimestamp);
  };

  public query ({ caller }) func isProUser() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check membership");
    };
    switch (userProfiles.get(caller)) {
      case (?profile) { profile.membership == #pro };
      case (null) { false };
    };
  };

  public query ({ caller }) func isGodUser() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check membership");
    };
    switch (userProfiles.get(caller)) {
      case (?profile) { profile.membership == #god };
      case (null) { false };
    };
  };
};
