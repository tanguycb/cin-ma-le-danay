import Map "mo:core/Map";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Migration "migration";

(with migration = Migration.run)
actor {
  include MixinStorage();

  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  module Film {
    public type Type = {
      id : Nat;
      title : Text;
      synopsis : Text;
      genre : Text;
      durationMinutes : Nat;
      trailerUrl : Text;
      posterUrl : Text;
      isActive : Bool;
    };
  };

  module FilmOrder {
    public func compare(f1 : Film.Type, f2 : Film.Type) : Order.Order {
      Nat.compare(f1.id, f2.id);
    };
  };

  module Screening {
    public type Type = {
      id : Nat;
      filmId : Nat;
      date : Text;
      time : Text;
      isSpecialEvent : Bool;
      eventNote : Text;
    };
  };

  module ScreeningOrder {
    public func compare(s1 : Screening.Type, s2 : Screening.Type) : Order.Order {
      switch (Text.compare(s1.date, s2.date)) {
        case (#equal) { Text.compare(s1.time, s2.time) };
        case (order) { order };
      };
    };
  };

  module Booking {
    public type Type = {
      id : Nat;
      screeningId : Nat;
      seats : [Nat];
      customerName : Text;
      customerEmail : Text;
      totalCents : Nat;
      status : Text;
      createdAt : Int;
    };
  };

  module BookingOrder {
    public func compare(b1 : Booking.Type, b2 : Booking.Type) : Order.Order {
      Nat.compare(b1.id, b2.id);
    };
  };

  module Event {
    public type Type = {
      id : Nat;
      title : Text;
      description : Text;
      date : Text;
      time : Text;
      isFree : Bool;
      targetAudience : Text;
    };
  };

  module EventOrder {
    public func compare(e1 : Event.Type, e2 : Event.Type) : Order.Order {
      Text.compare(e1.date, e2.date);
    };
  };

  module NewsItem {
    public type Type = {
      id : Nat;
      title : Text;
      body : Text;
      publishedAt : Int;
      isPublished : Bool;
    };
  };

  module NewsItemOrder {
    public func compare(n1 : NewsItem.Type, n2 : NewsItem.Type) : Order.Order {
      Int.compare(n1.publishedAt, n2.publishedAt);
    };
  };

  public type UserProfile = {
    name : Text;
  };

  public type ReservationInfo = {
    bookingId : Nat;
    screeningId : Nat;
    screeningDate : Text;
    screeningTime : Text;
    filmId : Nat;
    seats : [Nat];
    customerName : Text;
    customerEmail : Text;
    totalCents : Nat;
    status : Text;
    createdAt : Int;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let films = Map.empty<Nat, Film.Type>();
  let screenings = Map.empty<Nat, Screening.Type>();
  let bookings = Map.empty<Nat, Booking.Type>();
  let events = Map.empty<Nat, Event.Type>();
  let newsItems = Map.empty<Nat, NewsItem.Type>();

  var nextFilmId = 1;
  var nextScreeningId = 1;
  var nextBookingId = 1;
  var nextEventId = 1;
  var nextNewsItemId = 1;

  // Stripe Integration
  var stripeConfig : ?Stripe.StripeConfiguration = null;

  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can configure Stripe");
    };
    stripeConfig := ?config;
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?config) { await Stripe.getSessionStatus(config, sessionId, transform) };
    };
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?config) {
        await Stripe.createCheckoutSession(config, caller, items, successUrl, cancelUrl, transform);
      };
    };
  };

  // User Profile Management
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

  // Film Management - Public read access for active films
  public query func getActiveFilms() : async [Film.Type] {
    let activeFilmsList = List.empty<Film.Type>();
    for (film in films.values()) {
      if (film.isActive) {
        activeFilmsList.add(film);
      };
    };
    activeFilmsList.reverse().toArray().sort(
      func(f1, f2) {
        Nat.compare(f1.id, f2.id);
      }
    );
  };

  public shared ({ caller }) func addFilm(film : Film.Type) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add films");
    };
    let newFilm = { film with id = nextFilmId };
    films.add(nextFilmId, newFilm);
    nextFilmId += 1;
  };

  public shared ({ caller }) func updateFilm(film : Film.Type) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update films");
    };
    switch (films.get(film.id)) {
      case (null) { Runtime.trap("Film does not exist") };
      case (?_) {
        films.add(film.id, film);
      };
    };
  };

  public shared ({ caller }) func deleteFilm(filmId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete films");
    };
    switch (films.get(filmId)) {
      case (null) { Runtime.trap("Film does not exist") };
      case (?_) {
        films.remove(filmId);
      };
    };
  };

  // Screening Management - Public read access
  public query func getScreeningsByDate(date : Text) : async [Screening.Type] {
    let screeningsList = List.empty<Screening.Type>();
    for (screening in screenings.values()) {
      if (screening.date == date) {
        screeningsList.add(screening);
      };
    };
    screeningsList.reverse().toArray().sort(
      func(s1, s2) {
        switch (Text.compare(s1.date, s2.date)) {
          case (#equal) { Text.compare(s1.time, s2.time) };
          case (order) { order };
        };
      }
    );
  };

  public query func getScreeningsByDateRange(from : Text, to : Text) : async [Screening.Type] {
    let filteredList = List.empty<Screening.Type>();
    for (screening in screenings.values()) {
      switch (Text.compare(screening.date, from)) {
        case (#less) {};
        case (#greater) {
          switch (Text.compare(screening.date, to)) {
            case (#less) {
              filteredList.add(screening);
            };
            case (#equal) {
              filteredList.add(screening);
            };
            case (_) {};
          };
        };
        case (#equal) {
          filteredList.add(screening);
        };
      };
    };
    filteredList.reverse().toArray().sort(
      func(s1, s2) {
        switch (Text.compare(s1.date, s2.date)) {
          case (#equal) { Text.compare(s1.time, s2.time) };
          case (order) { order };
        };
      }
    );
  };

  public shared ({ caller }) func addScreening(screening : Screening.Type) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add screenings");
    };
    let newScreening = { screening with id = nextScreeningId };
    screenings.add(nextScreeningId, newScreening);
    nextScreeningId += 1;
  };

  public shared ({ caller }) func updateScreening(screening : Screening.Type) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update screenings");
    };
    switch (screenings.get(screening.id)) {
      case (null) { Runtime.trap("Screening does not exist") };
      case (?_) {
        screenings.add(screening.id, screening);
      };
    };
  };

  public shared ({ caller }) func deleteScreening(screeningId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete screenings");
    };
    switch (screenings.get(screeningId)) {
      case (null) { Runtime.trap("Screening does not exist") };
      case (?_) {
        screenings.remove(screeningId);
      };
    };
  };

  // Booking Management - Public read for seat availability, anyone can create booking
  public query func getBookedSeats(screeningId : Nat) : async [Nat] {
    let bookedSeatsList = List.empty<Nat>();
    for (booking in bookings.values()) {
      if (booking.screeningId == screeningId and (booking.status == "confirmed" or booking.status == "checked-in")) {
        for (seat in booking.seats.values()) {
          bookedSeatsList.add(seat);
        };
      };
    };
    bookedSeatsList.reverse().toArray();
  };

  public shared ({ caller }) func createBooking(screeningId : Nat, seats : [Nat], customerName : Text, customerEmail : Text, totalCents : Nat) : async Nat {
    let booking : Booking.Type = {
      id = nextBookingId;
      screeningId;
      seats;
      customerName;
      customerEmail;
      totalCents;
      status = "confirmed";
      createdAt = Time.now();
    };
    bookings.add(nextBookingId, booking);
    nextBookingId += 1;
    booking.id;
  };

  public shared ({ caller }) func updateBookingStatus(bookingId : Nat, status : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update booking status");
    };
    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking does not exist") };
      case (?booking) {
        let updatedBooking = { booking with status };
        bookings.add(bookingId, updatedBooking);
      };
    };
  };

  // Check-in booking function (admin only)
  public shared ({ caller }) func checkInBooking(bookingId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can check in bookings");
    };

    switch (bookings.get(bookingId)) {
      case (null) { false };
      case (?booking) {
        let updatedBooking = { booking with status = "checked-in" };
        bookings.add(bookingId, updatedBooking);
        true;
      };
    };
  };

  // Get all reservations for a date range (admin only)
  public shared ({ caller }) func getReservations(from : Text, to : Text) : async [ReservationInfo] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view reservations");
    };

    let reservationsList = List.empty<ReservationInfo>();

    for (booking in bookings.values()) {
      switch (screenings.get(booking.screeningId)) {
        case (null) {};
        case (?screening) {
          if (screening.date >= from and screening.date <= to) {
            reservationsList.add({
              bookingId = booking.id;
              screeningId = booking.screeningId;
              screeningDate = screening.date;
              screeningTime = screening.time;
              filmId = screening.filmId;
              seats = booking.seats;
              customerName = booking.customerName;
              customerEmail = booking.customerEmail;
              totalCents = booking.totalCents;
              status = booking.status;
              createdAt = booking.createdAt;
            });
          };
        };
      };
    };

    reservationsList.reverse().toArray();
  };

  // Event Management - Public read access
  public query func getUpcomingEvents() : async [Event.Type] {
    let upcomingEventsList = List.empty<Event.Type>();
    for (event in events.values()) {
      if (event.date >= "2024-06-09") {
        upcomingEventsList.add(event);
      };
    };
    upcomingEventsList.reverse().toArray().sort(
      func(e1, e2) {
        Text.compare(e1.date, e2.date);
      }
    );
  };

  public shared ({ caller }) func addEvent(event : Event.Type) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add events");
    };
    let newEvent = { event with id = nextEventId };
    events.add(nextEventId, newEvent);
    nextEventId += 1;
  };

  public shared ({ caller }) func updateEvent(event : Event.Type) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update events");
    };
    switch (events.get(event.id)) {
      case (null) { Runtime.trap("Event does not exist") };
      case (?_) {
        events.add(event.id, event);
      };
    };
  };

  public shared ({ caller }) func deleteEvent(eventId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete events");
    };
    switch (events.get(eventId)) {
      case (null) { Runtime.trap("Event does not exist") };
      case (?_) {
        events.remove(eventId);
      };
    };
  };

  // News Management - Public read access for published news
  public query func getPublishedNews() : async [NewsItem.Type] {
    let publishedNewsList = List.empty<NewsItem.Type>();
    for (newsItem in newsItems.values()) {
      if (newsItem.isPublished) {
        publishedNewsList.add(newsItem);
      };
    };
    publishedNewsList.reverse().toArray().sort(
      func(n1, n2) {
        Int.compare(n1.publishedAt, n2.publishedAt);
      }
    );
  };

  public shared ({ caller }) func addNewsItem(newsItem : NewsItem.Type) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add news items");
    };
    let newNewsItem = { newsItem with id = nextNewsItemId };
    newsItems.add(nextNewsItemId, newNewsItem);
    nextNewsItemId += 1;
  };

  public shared ({ caller }) func updateNewsItem(newsItem : NewsItem.Type) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update news items");
    };
    switch (newsItems.get(newsItem.id)) {
      case (null) { Runtime.trap("News item does not exist") };
      case (?_) {
        newsItems.add(newsItem.id, newsItem);
      };
    };
  };

  public shared ({ caller }) func deleteNewsItem(newsItemId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete news items");
    };
    switch (newsItems.get(newsItemId)) {
      case (null) { Runtime.trap("News item does not exist") };
      case (?_) {
        newsItems.remove(newsItemId);
      };
    };
  };

  public type ScreeningStats = {
    sold : Nat;
    available : Nat;
    revenueCents : Nat;
  };

  public query ({ caller }) func getScreeningStats(screeningId : Nat) : async ScreeningStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view screening statistics");
    };

    let totalCapacity = 80;

    var sold = 0;
    var revenueCents = 0;

    for (b in bookings.values()) {
      if (b.screeningId == screeningId and (b.status == "confirmed" or b.status == "checked-in")) {
        sold += b.seats.size();
        revenueCents += b.totalCents;
      };
    };

    {
      sold;
      available = totalCapacity - sold;
      revenueCents;
    };
  };

  public type FullScreeningStats = {
    screeningId : Nat;
    filmId : Nat;
    date : Text;
    time : Text;
    sold : Nat;
    available : Nat;
    revenueCents : Nat;
  };

  public query ({ caller }) func getAllScreeningsStats(from : Text, to : Text) : async [FullScreeningStats] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view screening statistics");
    };

    let statsList = List.empty<FullScreeningStats>();
    let totalCapacity = 80;

    for (screening in screenings.values()) {
      let inRange = switch (Text.compare(screening.date, from)) {
        case (#less) { false };
        case (#equal) { true };
        case (#greater) {
          switch (Text.compare(screening.date, to)) {
            case (#less) { true };
            case (#equal) { true };
            case (#greater) { false };
          };
        };
      };

      if (inRange) {
        var sold = 0;
        var revenueCents = 0;

        for (b in bookings.values()) {
          if (b.screeningId == screening.id and (b.status == "confirmed" or b.status == "checked-in")) {
            sold += b.seats.size();
            revenueCents += b.totalCents;
          };
        };

        statsList.add({
          screeningId = screening.id;
          filmId = screening.filmId;
          date = screening.date;
          time = screening.time;
          sold;
          available = totalCapacity - sold;
          revenueCents;
        });
      };
    };

    statsList.toArray();
  };

  public shared ({ caller }) func createWalkInBooking(screeningId : Nat, seats : [Nat], adultCount : Nat, childCount : Nat, cardCount : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create walk-in bookings");
    };

    let totalCents = (adultCount * 990) + (childCount * 600) + (cardCount * 750);

    let booking : Booking.Type = {
      id = nextBookingId;
      screeningId;
      seats;
      customerName = "walk-in";
      customerEmail = "";
      totalCents;
      status = "confirmed";
      createdAt = Time.now();
    };

    bookings.add(nextBookingId, booking);
    nextBookingId += 1;
    booking.id;
  };
};
