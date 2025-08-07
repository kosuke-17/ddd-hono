# DDD Hono Application

TypeScript と Hono を用いた DDD アーキテクチャのサンプルアプリケーション

## 前提条件

- Node.js (v18 以上)
- npm
- PostgreSQL (v13 以上)

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. PostgreSQL データベースの起動（Docker Compose 使用）

```bash
npm run db:up
```

または

```bash
docker-compose up -d
```

このコマンドで PostgreSQL コンテナが自動的に起動し、データベース `ddd_hono_db` が作成されます。

環境変数ファイル（`.env`）は既に設定済みです：

```bash
DATABASE_URL="postgresql://postgres:password@localhost:5432/ddd_hono_db?schema=public"
NODE_ENV="development"
```

### 3. データベースの初期化

```bash
npm run db:generate
npm run db:migrate
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

サーバーは http://localhost:3000 で起動します。

## 利用可能なコマンド

### アプリケーション

- `npm run dev` - 開発サーバーの起動（ホットリロード付き）
- `npm run build` - TypeScript のビルド
- `npm start` - 本番サーバーの起動

### データベース（Docker）

- `npm run db:up` - PostgreSQL コンテナの起動
- `npm run db:down` - PostgreSQL コンテナの停止
- `npm run db:logs` - PostgreSQL ログの表示

### データベース（Prisma）

- `npm run db:migrate` - データベースマイグレーション
- `npm run db:generate` - Prisma クライアントの生成
- `npm run db:studio` - Prisma Studio の起動
- `npm run db:reset` - データベースのリセット

## プロジェクト構造

```
src/
├── domain/                 # ドメイン層
│   ├── user/              # ユーザー境界コンテキスト
│   │   ├── aggregates/    # 集約
│   │   ├── entities/      # エンティティ
│   │   ├── value-objects/ # 値オブジェクト
│   │   ├── services/      # ドメインサービス
│   │   ├── repositories/  # リポジトリインターフェース
│   │   └── events/        # ドメインイベント
│   └── shared/            # 共有ドメインコンポーネント
├── application/           # アプリケーション層
│   ├── user/             # ユーザー用途
│   │   ├── commands/     # コマンド
│   │   ├── queries/      # クエリ
│   │   └── services/     # アプリケーションサービス
│   └── shared/           # 共有アプリケーションコンポーネント
├── infrastructure/       # インフラストラクチャ層
│   ├── persistence/      # データ永続化
│   ├── adapters/         # 外部サービスアダプター
│   └── http/             # HTTP関連
└── presentation/         # プレゼンテーション層
    ├── controllers/      # コントローラー
    ├── middlewares/      # ミドルウェア
    ├── schemas/          # リクエスト/レスポンススキーマ
    └── app.ts           # Honoアプリケーション
```

## API エンドポイント

### ヘルスチェック

- `GET /` - アプリケーションの状態確認

### ユーザー管理

- `POST /api/users` - ユーザー作成
- `GET /api/users/:id` - ユーザー詳細取得
- `GET /api/users` - ユーザー一覧取得

### 使用例

```bash
# ユーザー作成
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"id": "550e8400-e29b-41d4-a716-446655440000", "name": "John Doe", "email": "john.doe@example.com"}'

# ユーザー取得
curl http://localhost:3000/api/users/550e8400-e29b-41d4-a716-446655440000

# ユーザー一覧
curl http://localhost:3000/api/users
```

## 技術スタック

- **フレームワーク**: Hono
- **言語**: TypeScript
- **ORM**: Prisma
- **データベース**: PostgreSQL
- **バリデーション**: Zod
- **アーキテクチャ**: Domain Driven Design (DDD)
