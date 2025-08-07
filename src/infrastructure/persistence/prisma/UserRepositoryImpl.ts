import { PrismaClient } from "@prisma/client";
import { IUserRepository } from "../../../domain/user/repositories/IUserRepository";
import { User } from "../../../domain/user/aggregates/User";
import { UserId } from "../../../domain/user/value-objects/UserId";
import { EmailAddress } from "../../../domain/user/value-objects/EmailAddress";

export class UserRepositoryImpl implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: UserId): Promise<User | null> {
    const userData = await this.prisma.user.findUnique({
      where: { id: id.toString() },
    });

    if (!userData) {
      return null;
    }

    // DB モデルからドメインモデルへの変換
    return User.fromPrimitives(
      userData.id,
      userData.name,
      userData.email,
      userData.createdAt,
      userData.updatedAt
    );
  }

  async findByEmail(email: EmailAddress): Promise<User | null> {
    const userData = await this.prisma.user.findUnique({
      where: { email: email.toString() },
    });

    if (!userData) {
      return null;
    }

    return User.fromPrimitives(
      userData.id,
      userData.name,
      userData.email,
      userData.createdAt,
      userData.updatedAt
    );
  }

  async save(user: User): Promise<void> {
    const primitives = user.toPrimitives();

    await this.prisma.user.upsert({
      where: { id: primitives.id },
      update: {
        name: primitives.name,
        email: primitives.email,
        updatedAt: primitives.updatedAt,
      },
      create: {
        id: primitives.id,
        name: primitives.name,
        email: primitives.email,
        createdAt: primitives.createdAt,
        updatedAt: primitives.updatedAt,
      },
    });
  }

  async delete(id: UserId): Promise<void> {
    await this.prisma.user.delete({
      where: { id: id.toString() },
    });
  }

  async exists(id: UserId): Promise<boolean> {
    const count = await this.prisma.user.count({
      where: { id: id.toString() },
    });
    return count > 0;
  }
}
