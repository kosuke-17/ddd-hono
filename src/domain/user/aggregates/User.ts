import { AggregateRoot } from "../../shared/core/AggregateRoot";
import { DomainException } from "../../shared/exceptions/DomainException";
import { UserId } from "../value-objects/UserId";
import { EmailAddress } from "../value-objects/EmailAddress";
import { UserCreatedEvent } from "../events/UserCreatedEvent";
import { UserNameChangedEvent } from "../events/UserNameChangedEvent";

export class User extends AggregateRoot<UserId> {
  private constructor(
    id: UserId,
    private _name: string,
    private _email: EmailAddress,
    private _createdAt: Date,
    private _updatedAt: Date
  ) {
    super(id);
  }

  static create(id: UserId, name: string, email: EmailAddress): User {
    const now = new Date();
    const user = new User(id, name, email, now, now);

    // ドメインイベントの発行
    user.addDomainEvent(
      new UserCreatedEvent(id.toString(), name, email.toString())
    );

    return user;
  }

  static fromPrimitives(
    id: string,
    name: string,
    email: string,
    createdAt: Date,
    updatedAt: Date
  ): User {
    return new User(
      UserId.create(id),
      name,
      new EmailAddress(email),
      createdAt,
      updatedAt
    );
  }

  changeName(newName: string): void {
    if (!newName) {
      throw new DomainException("Name cannot be empty");
    }

    if (newName.length > 100) {
      throw new DomainException("Name is too long (max 100 characters)");
    }

    const oldName = this._name;
    this._name = newName;
    this._updatedAt = new Date();

    // ドメインイベントの発行
    this.addDomainEvent(
      new UserNameChangedEvent(this.id.toString(), oldName, newName)
    );
  }

  changeEmail(newEmail: EmailAddress): void {
    this._email = newEmail;
    this._updatedAt = new Date();
  }

  // Getters
  get name(): string {
    return this._name;
  }

  get email(): EmailAddress {
    return this._email;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  // DTO への変換
  toPrimitives() {
    return {
      id: this.id.toString(),
      name: this._name,
      email: this._email.toString(),
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }
}
