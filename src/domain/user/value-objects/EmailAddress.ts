import { ValueObject } from "../../shared/core/ValueObject";
import { DomainException } from "../../shared/exceptions/DomainException";

export class EmailAddress extends ValueObject<string> {
  constructor(value: string) {
    super(value);
  }

  protected validate(value: string): void {
    if (!value) {
      throw new DomainException("Email address cannot be empty");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      throw new DomainException("Invalid email address format");
    }

    if (value.length > 254) {
      throw new DomainException("Email address is too long");
    }
  }

  toString(): string {
    return this.getValue();
  }
}
