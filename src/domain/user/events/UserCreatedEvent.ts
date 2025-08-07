import { DomainEvent } from "../../shared/core/DomainEvent";

export class UserCreatedEvent extends DomainEvent {
  constructor(
    public readonly userId: string,
    public readonly name: string,
    public readonly email: string
  ) {
    super();
  }

  getEventName(): string {
    return "UserCreated";
  }
}
