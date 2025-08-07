import { User } from "../aggregates/User";
import { UserId } from "../value-objects/UserId";
import { EmailAddress } from "../value-objects/EmailAddress";

export interface IUserRepository {
  findById(id: UserId): Promise<User | null>;
  findByEmail(email: EmailAddress): Promise<User | null>;
  save(user: User): Promise<void>;
  delete(id: UserId): Promise<void>;
  exists(id: UserId): Promise<boolean>;
}
