export abstract class Entity<T> {
  protected readonly id: T;

  constructor(id: T) {
    this.id = id;
  }

  public getId(): T {
    return this.id;
  }

  public equals(other: Entity<T>): boolean {
    return this.id === other.id;
  }
}
