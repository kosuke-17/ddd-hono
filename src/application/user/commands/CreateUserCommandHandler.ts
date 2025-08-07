import { ICommandHandler } from "../../shared/interfaces/ICommandHandler";
import { CreateUserCommand } from "./CreateUserCommand";
import { IUserRepository } from "../../../domain/user/repositories/IUserRepository";
import { User } from "../../../domain/user/aggregates/User";
import { UserId } from "../../../domain/user/value-objects/UserId";
import { EmailAddress } from "../../../domain/user/value-objects/EmailAddress";
import { DomainException } from "../../../domain/shared/exceptions/DomainException";

export class CreateUserCommandHandler
  implements ICommandHandler<CreateUserCommand>
{
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(command: CreateUserCommand): Promise<void> {
    // メールアドレスの重複チェック
    const emailAddress = new EmailAddress(command.email);
    const existingUser = await this.userRepository.findByEmail(emailAddress);
    if (existingUser) {
      throw new DomainException("User with this email already exists");
    }

    // ユーザーIDの重複チェック
    const userId = UserId.create(command.id);
    const userExists = await this.userRepository.exists(userId);
    if (userExists) {
      throw new DomainException("User with this ID already exists");
    }

    // ドメイン層のロジックを呼び出す
    const user = User.create(userId, command.name, emailAddress);

    // 永続化
    await this.userRepository.save(user);
  }
}
