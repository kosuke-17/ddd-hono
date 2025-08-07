import { ICommand } from "../../shared/interfaces/ICommand";

export class CreateUserCommand implements ICommand {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string
  ) {}
}
