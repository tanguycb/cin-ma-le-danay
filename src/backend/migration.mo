module {
  // No state changes just internal logic bugfixes
  type Actor = {
    // fields are inferred
  };

  public func run(old : Actor) : Actor {
    old;
  };
};
