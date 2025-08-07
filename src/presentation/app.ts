import { Hono } from "hono";
import { logger } from "hono/logger";
import { cors } from "hono/cors";
import { userRoutes } from "./controllers/UserController";

const app = new Hono();

app.use(logger());
app.use(cors());

// ヘルスチェックエンドポイント
app.get("/", (c) => {
  return c.json({
    message: "DDD Hono Application is running!",
    version: "1.0.0",
    architecture: "Domain Driven Design with Clean Architecture",
  });
});

// API ルートの登録
app.route("/api/users", userRoutes);

// エラーハンドリング
app.onError((err, c) => {
  console.error(`${err}`);
  return c.json({ error: "Internal Server Error", message: err.message }, 500);
});

// 404 ハンドリング
app.notFound((c) => {
  return c.json(
    { error: "Not Found", message: "The requested resource was not found" },
    404
  );
});

export default app;
