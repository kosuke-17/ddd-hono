import { ValueObject } from "../../shared/core/ValueObject";
import { DomainException } from "../../shared/exceptions/DomainException";

export class UserId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(value: string): UserId {
    return new UserId(value);
  }

  static generate(): UserId {
    const uuid = crypto.randomUUID();
    return new UserId(uuid);
  }

  protected validate(value: string): void {
    if (!value) {
      throw new DomainException("UserId cannot be empty");
    }

    // UUID形式の検証
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(value)) {
      throw new DomainException("UserId must be a valid UUID");
    }
  }

  toString(): string {
    return this.getValue();
  }
}
