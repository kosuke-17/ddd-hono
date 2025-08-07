import { DomainEvent } from "../../shared/core/DomainEvent";

export class UserNameChangedEvent extends DomainEvent {
  constructor(
    public readonly userId: string,
    public readonly oldName: string,
    public readonly newName: string
  ) {
    super();
  }

  getEventName(): string {
    return "UserNameChanged";
  }
}
