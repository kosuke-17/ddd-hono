import { IQueryHandler } from "../../shared/interfaces/IQueryHandler";
import { GetUserQuery } from "./GetUserQuery";
import { IUserRepository } from "../../../domain/user/repositories/IUserRepository";
import { UserId } from "../../../domain/user/value-objects/UserId";

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export class GetUserQueryHandler
  implements IQueryHandler<GetUserQuery, UserResponse | null>
{
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(query: GetUserQuery): Promise<UserResponse | null> {
    const userId = UserId.create(query.id);
    const user = await this.userRepository.findById(userId);

    if (!user) {
      return null;
    }

    // 読み取りモデルへの変換
    return {
      id: user.getId().toString(),
      name: user.name,
      email: user.email.toString(),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
