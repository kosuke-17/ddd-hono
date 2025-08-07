TypeScript と Hono を用いた DDD アーキテクチャ例
Hono は、Web 標準に基づいて構築された軽量で高速な Web フレームワークであり、TypeScript のファーストクラスサポートを提供しています 。DDD の原則と組み合わせることで、ビジネスロジックに焦点を当てた、保守性と拡張性の高いアプリケーションを構築できます。

ここでは、一般的な DDD のレイヤードアーキテクチャ（クリーンアーキテクチャやヘキサゴナルアーキテクチャの考え方を含む）を Hono アプリケーションに適用する例を示します。

プロジェクトのディレクトリ構造例
src/
├── domain/
│ ├── <BoundedContextName>/
│ │ ├── aggregates/
│ │ │ └── <AggregateRootName>.ts (例: User.ts, Order.ts)
│ │ ├── entities/
│ │ │ └── <EntityName>.ts (例: OrderItem.ts)
│ │ ├── value-objects/
│ │ │ └── <ValueObjectName>.ts (例: UserId.ts, EmailAddress.ts, Price.ts)
│ │ ├── services/
│ │ │ └── <DomainService>.ts (例: UserService.ts, OrderDomainService.ts)
│ │ ├── repositories/
│ │ │ └── I<AggregateRootName>Repository.ts (例: IUserRepository.ts, IOrderRepository.ts)
│ │ └── events/
│ │ └── <DomainEvent>.ts (例: UserCreatedEvent.ts, OrderPlacedEvent.ts)
│ └── shared/
│ ├── core/
│ │ ├── AggregateRoot.ts
│ │ ├── Entity.ts
│ │ ├── ValueObject.ts
│ │ └── DomainEvent.ts
│ └── exceptions/
│ └── DomainException.ts
├── application/
│ ├── <BoundedContextName>/
│ │ ├── commands/
│ │ │ ├── <CommandName>.ts (例: CreateUserCommand.ts)
│ │ │ └── <CommandName>Handler.ts (例: CreateUserCommandHandler.ts)
│ │ ├── queries/
│ │ │ ├── <QueryName>.ts (例: GetUserQuery.ts)
│ │ │ └── <QueryName>Handler.ts (例: GetUserQueryHandler.ts)
│ │ └── services/
│ │ └── <ApplicationService>.ts (例: UserApplicationService.ts)
│ └── shared/
│ ├── interfaces/
│ │ ├── ICommand.ts
│ │ ├── ICommandHandler.ts
│ │ ├── IQuery.ts
│ │ └── IQueryHandler.ts
│ └── decorators/
│ └── Transactional.ts
├── infrastructure/
│ ├── persistence/
│ │ ├── <DatabaseType>/ (例: prisma/, typeorm/, in-memory/)
│ │ │ └── <AggregateRootName>RepositoryImpl.ts (例: UserRepositoryImpl.ts, OrderRepositoryImpl.ts)
│ │ └── models/ (DB スキーマに対応するモデル)
│ │ └── <DatabaseModel>.ts (例: UserSchema.ts, OrderSchema.ts)
│ ├── adapters/
│ │ └── <ExternalService>Adapter.ts (例: EmailServiceAdapter.ts)
│ ├── http/
│ │ └── hono/
│ │ └── routes/
│ │ └── <BoundedContextName>Routes.ts (例: UserRoutes.ts, OrderRoutes.ts)
│ └── shared/
│ └── utils/
│ └── Logger.ts
├── presentation/ (Hono のルーティングとリクエスト/レスポンスの処理)
│ ├── controllers/
│ │ └── <BoundedContextName>Controller.ts (例: UserController.ts)
│ ├── middlewares/
│ │ └── AuthMiddleware.ts
│ ├── schemas/
│ │ └── <RequestResponseSchema>.ts (Zod などによるバリデーションスキーマ) [2]
│ └── app.ts (Hono アプリケーションのエントリポイント)
└── main.ts (アプリケーションの起動スクリプト)
各層の役割と Hono/TypeScript での実装例
Domain Layer (ドメイン層):

役割: ビジネスロジックの核であり、ビジネスルール、概念、状態を表現します。特定の技術（データベース、フレームワークなど）に依存しません 。

構成要素:

集約 (Aggregate): 整合性を保つべきオブジェクトのまとまり。集約ルートを通じてのみ外部から操作されます 。

エンティティ (Entity): 識別子によって区別されるオブジェクト。属性が変化しても同一性を保ちます 。

値オブジェクト (Value Object): 識別子を持たず、その属性値によってのみ区別される不変なオブジェクト 。

ドメインサービス (Domain Service): 特定のエンティティや値オブジェクトに属さない、複数のドメインオブジェクトにまたがるビジネスロジックをカプセル化します 。

リポジトリインターフェース (Repository Interface): ドメインオブジェクト（特に集約ルート）の永続化と取得を抽象化するインターフェースです。具体的な実装はインフラ層に委ねられます 。

ドメインイベント (Domain Event): ドメイン内で発生した重要なビジネス上の出来事を表現します 。

TypeScript での例:

TypeScript

// src/domain/user/value-objects/UserId.ts
export class UserId {
private constructor(readonly value: string) {
if (!value) throw new Error('UserId cannot be empty');
// 必要に応じてバリデーション
}
static create(value: string): UserId {
return new UserId(value);
}
equals(other: UserId): boolean {
return this.value === other.value;
}
}

// src/domain/user/aggregates/User.ts
import { UserId } from '../value-objects/UserId';
import { EmailAddress } from '../value-objects/EmailAddress'; // 仮定
import { DomainEvent } from '../../shared/core/DomainEvent'; // 仮定

export class User {
private constructor(
readonly id: UserId,
private \_name: string,
private \_email: EmailAddress,
private \_createdAt: Date,
private \_updatedAt: Date
) {}

static create(id: UserId, name: string, email: EmailAddress): User {
const now = new Date();
// ドメインイベントの発行
// DomainEventPublisher.publish(new UserCreatedEvent(id.value, name, email.value));
return new User(id, name, email, now, now);
}

changeName(newName: string): void {
if (!newName) throw new Error('Name cannot be empty');
this.\_name = newName;
this.\_updatedAt = new Date();
// ドメインイベントの発行
// DomainEventPublisher.publish(new UserNameChangedEvent(this.id.value, newName));
}

get name(): string { return this.\_name; }
get email(): EmailAddress { return this.\_email; }
get createdAt(): Date { return this.\_createdAt; }
get updatedAt(): Date { return this.\_updatedAt; }
}

// src/domain/user/repositories/IUserRepository.ts
import { User } from '../aggregates/User';
import { UserId } from '../value-objects/UserId';

export interface IUserRepository {
findById(id: UserId): Promise<User | null>;
save(user: User): Promise<void>;
delete(id: UserId): Promise<void>;
}
Application Layer (アプリケーション層):

役割: ユーザーのユースケース（アプリケーションの機能）を定義し、ドメイン層のオブジェクトやサービスを呼び出してビジネスロジックの実行フローを制御します。ビジネスロジック自体は含みません 。

構成要素:

コマンド (Command): ユーザーの意図（何をしたいか）を表現するデータ転送オブジェクト（DTO）。

コマンドハンドラ (Command Handler): 特定のコマンドを受け取り、ドメイン層のオブジェクトを操作してビジネスロジックを実行します。

クエリ (Query): データの取得要求を表現する DTO。

クエリハンドラ (Query Handler): 特定のクエリを受け取り、読み取りモデルからデータを取得します。

アプリケーションサービス (Application Service): 複数のドメインサービスやリポジトリを協調させて、特定のユースケースを実現します。

TypeScript での例 (CQRS パターンを適用):

TypeScript

// src/application/user/commands/CreateUserCommand.ts
export class CreateUserCommand {
constructor(readonly id: string, readonly name: string, readonly email: string) {}
}

// src/application/user/commands/CreateUserCommandHandler.ts
import { CreateUserCommand } from './CreateUserCommand';
import { IUserRepository } from '../../../domain/user/repositories/IUserRepository';
import { User } from '../../../domain/user/aggregates/User';
import { UserId } from '../../../domain/user/value-objects/UserId';
import { EmailAddress } from '../../../domain/user/value-objects/EmailAddress';

export class CreateUserCommandHandler {
constructor(private readonly userRepository: IUserRepository) {}

async execute(command: CreateUserCommand): Promise<void> {
const userId = UserId.create(command.id);
const emailAddress = new EmailAddress(command.email); // EmailAddress は ValueObject として定義済みと仮定

    // ドメイン層のロジックを呼び出す
    const user = User.create(userId, command.name, emailAddress);

    // 永続化
    await this.userRepository.save(user);

}
}

// src/application/user/queries/GetUserQuery.ts
export class GetUserQuery {
constructor(readonly id: string) {}
}

// src/application/user/queries/GetUserQueryHandler.ts
import { GetUserQuery } from './GetUserQuery';
import { IUserRepository } from '../../../domain/user/repositories/IUserRepository';
import { UserId } from '../../../domain/user/value-objects/UserId';

export class GetUserQueryHandler {
constructor(private readonly userRepository: IUserRepository) {}

async execute(query: GetUserQuery): Promise<{ id: string; name: string; email: string } | null> {
const userId = UserId.create(query.id);
const user = await this.userRepository.findById(userId);
if (!user) {
return null;
}
// 読み取りモデルへの変換
return {
id: user.id.value,
name: user.name,
email: user.email.value,
};
}
}
Infrastructure Layer (インフラストラクチャ層):

役割: ドメイン層で定義されたインターフェース（リポジトリなど）の具体的な実装を提供し、外部の技術的詳細（データベース、外部 API、フレームワーク固有の処理など）を扱います 。

構成要素:

リポジトリ実装: IUserRepository などのインターフェースを実装し、ORM（Prisma など）や直接的な DB クライアントを使ってデータ永続化を行います 。

アダプター: 外部サービス（メール送信、決済ゲートウェイなど）との連携を抽象化します。

HTTP ルーター/ハンドラー: Hono のルーティング設定や、リクエストのパース、レスポンスの生成など、HTTP 通信に関する具体的な処理を記述します。

TypeScript での例:

TypeScript

// src/infrastructure/persistence/prisma/UserRepositoryImpl.ts
import { PrismaClient } from '@prisma/client'; // Prisma ORM を使用
import { IUserRepository } from '../../../domain/user/repositories/IUserRepository';
import { User } from '../../../domain/user/aggregates/User';
import { UserId } from '../../../domain/user/value-objects/UserId';
import { EmailAddress } from '../../../domain/user/value-objects/EmailAddress';

export class UserRepositoryImpl implements IUserRepository {
constructor(private readonly prisma: PrismaClient) {}

async findById(id: UserId): Promise<User | null> {
const userData = await this.prisma.user.findUnique({
where: { id: id.value },
});
if (!userData) {
return null;
}
// DB モデルからドメインモデルへの変換
return User.create(
UserId.create(userData.id),
userData.name,
new EmailAddress(userData.email)
);
}

async save(user: User): Promise<void> {
await this.prisma.user.upsert({
where: { id: user.id.value },
update: { name: user.name, email: user.email.value, updatedAt: user.updatedAt },
create: {
id: user.id.value,
name: user.name,
email: user.email.value,
createdAt: user.createdAt,
updatedAt: user.updatedAt,
},
});
}

async delete(id: UserId): Promise<void> {
await this.prisma.user.delete({
where: { id: id.value },
});
}
}
Presentation Layer (プレゼンテーション層):

役割: ユーザーインターフェース（UI）に関連するロジックや、外部からのリクエストを受け取り、アプリケーション層に渡す役割を担います。Hono フレームワークが主にこの層の役割を果たします 。

構成要素:

コントローラー: HTTP リクエストを受け取り、リクエストデータをパースし、アプリケーション層のコマンドやクエリを呼び出します。その結果を HTTP レスポンスとして返します。

ミドルウェア: 認証、ロギング、エラーハンドリングなど、リクエスト処理の共通的な側面を扱います 。

スキーマ: Zod などのライブラリを用いて、リクエストやレスポンスのデータ構造を定義し、バリデーションを行います 。

Hono での例:

TypeScript

// src/presentation/controllers/UserController.ts
import { Hono } from 'hono';
import { z } from 'zod'; // Zod によるバリデーション
import { zValidator } from '@hono/zod-validator'; // Hono と Zod の連携
import { CreateUserCommand, CreateUserCommandHandler } from '../../application/user/commands/CreateUserCommandHandler'; // パスは仮定
import { GetUserQuery, GetUserQueryHandler } from '../../application/user/queries/GetUserQueryHandler'; // パスは仮定
import { IUserRepository } from '../../domain/user/repositories/IUserRepository'; // DIP のためインターフェースをインポート

// リクエストボディのスキーマ定義
const createUserSchema = z.object({
id: z.string().uuid(),
name: z.string().min(1),
email: z.string().email(),
});

const getUserSchema = z.object({
id: z.string().uuid(),
});

// Hono の Context に依存性を注入するための型拡張 [2]
type Env = {
Variables: {
userRepository: IUserRepository;
};
};

export const userRoutes = new Hono<Env>();

// 依存性の注入ミドルウェア (例: main.ts や app.ts で設定)
// ここでは簡略化のため、Hono の Context に直接設定する例を示す
userRoutes.use(async (c, next) => {
// 実際には DI コンテナなどから取得
const prisma = new PrismaClient(); // 実際にはシングルトン管理
c.set('userRepository', new UserRepositoryImpl(prisma));
await next();
});

userRoutes.post(
'/',
zValidator('json', createUserSchema),
async (c) => {
const { id, name, email } = c.req.valid('json');
const userRepository = c.get('userRepository');
const commandHandler = new CreateUserCommandHandler(userRepository);
const command = new CreateUserCommand(id, name, email);

    try {
      await commandHandler.execute(command);
      return c.json({ message: 'User created successfully' }, 201);
    } catch (error: any) {
      // ドメイン例外のハンドリング
      if (error instanceof Error) { // より具体的な例外型でハンドリング
        return c.json({ error: error.message }, 400);
      }
      return c.json({ error: 'Internal Server Error' }, 500);
    }

}
);

userRoutes.get(
'/:id',
zValidator('param', getUserSchema),
async (c) => {
const { id } = c.req.valid('param');
const userRepository = c.get('userRepository');
const queryHandler = new GetUserQueryHandler(userRepository);
const query = new GetUserQuery(id);

    try {
      const user = await queryHandler.execute(query);
      if (!user) {
        return c.json({ error: 'User not found' }, 404);
      }
      return c.json(user, 200);
    } catch (error: any) {
      return c.json({ error: 'Internal Server Error' }, 500);
    }

}
);

// src/presentation/app.ts (Hono アプリケーションのエントリポイント)
import { Hono } from 'hono';
import { userRoutes } from './controllers/UserController';
import { logger } from 'hono/logger'; // Hono のミドルウェア
import { cors } from 'hono/cors'; // Hono のミドルウェア

const app = new Hono();

app.use(logger()); // ロギングミドルウェア
app.use(cors()); // CORS ミドルウェア

app.route('/users', userRoutes); // ユーザー関連のルートを登録

// エラーハンドリング
app.onError((err, c) => {
console.error(`${err}`);
return c.text('Internal Server Error', 500);
});

export default app;
DDD 原則の適用
レイヤードアーキテクチャ: domain, application, infrastructure, presentation の各層が明確に分離され、依存関係が下位層から上位層への一方通行になっています 。

DIP (依存性逆転の原則): ドメイン層で IUserRepository のようなインターフェースを定義し、インフラ層の UserRepositoryImpl がそれを実装しています。アプリケーション層はインターフェースに依存するため、具体的な実装に結合されません 。Hono の Context に依存性を注入する仕組みを活用することで、この原則を適用できます 。

CQRS (Command Query Responsibility Segregation): CreateUserCommand/CreateUserCommandHandler と GetUserQuery/GetUserQueryHandler のように、データの変更操作（コマンド）とデータ取得操作（クエリ）が分離されています。これにより、それぞれの操作を独立して最適化し、スケーラビリティと保守性を向上させることが可能です 。

ユビキタス言語: コード内のクラス名、メソッド名、変数名がビジネスドメインの言葉（例: User, UserId, EmailAddress, CreateUserCommand, changeName）を反映するように設計されています 。

集約: User クラスが集約ルートとして機能し、その内部の整合性（例: UserId や EmailAddress のバリデーション）を自身で管理します 。リポジトリは集約単位で永続化を行います 。

このアーキテクチャは、Hono の軽量性と TypeScript の型安全性を活かしつつ、DDD の強力な設計原則を適用することで、複雑なビジネスロジックを持つアプリケーションを効果的に構築するための基盤を提供します。
