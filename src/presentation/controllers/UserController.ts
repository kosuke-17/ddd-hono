import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { PrismaClient } from "@prisma/client";
import { createUserSchema, getUserParamsSchema } from "../schemas/UserSchemas";
import { CreateUserCommand } from "../../application/user/commands/CreateUserCommand";
import { CreateUserCommandHandler } from "../../application/user/commands/CreateUserCommandHandler";
import { GetUserQuery } from "../../application/user/queries/GetUserQuery";
import { GetUserQueryHandler } from "../../application/user/queries/GetUserQueryHandler";
import { UserRepositoryImpl } from "../../infrastructure/persistence/prisma/UserRepositoryImpl";
import { DomainException } from "../../domain/shared/exceptions/DomainException";

// Hono の Context に依存性を注入するための型拡張
type Env = {
  Variables: {
    prisma: PrismaClient;
    userRepository: UserRepositoryImpl;
  };
};

export const userRoutes = new Hono<Env>();

// 依存性の注入ミドルウェア
userRoutes.use(async (c, next) => {
  // 実際にはDIコンテナから取得することを推奨
  const prisma = new PrismaClient();
  const userRepository = new UserRepositoryImpl(prisma);

  c.set("prisma", prisma);
  c.set("userRepository", userRepository);
  await next();
});

// ユーザー作成
userRoutes.post("/", zValidator("json", createUserSchema), async (c) => {
  const { id, name, email } = c.req.valid("json");
  const userRepository = c.get("userRepository");

  try {
    const commandHandler = new CreateUserCommandHandler(userRepository);
    const command = new CreateUserCommand(id, name, email);

    await commandHandler.execute(command);

    return c.json({ message: "User created successfully" }, 201);
  } catch (error: any) {
    if (error instanceof DomainException) {
      return c.json({ error: error.message }, 400);
    }

    console.error("Unexpected error:", error);
    return c.json({ error: "Internal Server Error" }, 500);
  }
});

// ユーザー取得
userRoutes.get("/:id", zValidator("param", getUserParamsSchema), async (c) => {
  const { id } = c.req.valid("param");
  const userRepository = c.get("userRepository");

  try {
    const queryHandler = new GetUserQueryHandler(userRepository);
    const query = new GetUserQuery(id);

    const user = await queryHandler.execute(query);

    if (!user) {
      return c.json({ error: "User not found" }, 404);
    }

    return c.json(user, 200);
  } catch (error: any) {
    if (error instanceof DomainException) {
      return c.json({ error: error.message }, 400);
    }

    console.error("Unexpected error:", error);
    return c.json({ error: "Internal Server Error" }, 500);
  }
});

// ユーザー一覧取得（簡単な実装）
userRoutes.get("/", async (c) => {
  const prisma = c.get("prisma");

  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 50, // 上限設定
    });

    return c.json(users, 200);
  } catch (error: any) {
    console.error("Unexpected error:", error);
    return c.json({ error: "Internal Server Error" }, 500);
  }
});
