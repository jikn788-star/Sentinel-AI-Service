# B01 部署与运行验证记录

- 日期：2026-12-18
- 状态：自检完成；B01 有条件通过（2026-12-18）
- B01 收尾补充：仓库可配置文件中已移除本地默认数据库密码；复现时先编辑被 Git 忽略的 `.env` 设置 `POSTGRES_PASSWORD` 与 `SPRING_DATASOURCE_PASSWORD`，并使用 `docker compose --env-file .env -f ...`。验证时的运行结果保留如下；清理后已重新执行 `scripts/verify.ps1`（退出码 0）。
- 环境：Windows + PowerShell；`D:\Sentinel-AI-Service`
- 证据汇总：[TEST_REPORT.md](../../../TEST_REPORT.md)

## 1. Docker 环境恢复过程

B00/初检状态：

- Docker CLI 与 Compose 存在；`docker info` 连接 `npipe:////./pipe/dockerDesktopLinuxEngine` 失败；`com.docker.service` 为 `Stopped`。
- 本机未安装 PostgreSQL 17；主机 Redis 为 3.0.504（可能被其他项目使用，未复用）。

B01 处理：

1. 检查现有 `sentinel-*` 容器：存在其他项目的已退出容器，**未修改、未删除、未复用**。
2. 启动 Docker Desktop 后 `docker info` 返回 `29.6.1`，守护进程恢复。
3. 使用独立 Compose 项目 `sentinel-ai-service-dev`、独立网络与命名卷，未触碰既有资源。
4. 未尝试覆盖或清理主机已有 Redis/数据库/容器/卷。

## 2. Compose 数据基础设施验证

命令：

```powershell
docker compose -f infrastructure/docker-compose/docker-compose.yml up -d
docker compose -f infrastructure/docker-compose/docker-compose.yml ps
```

结果（2026-12-18）：

| 服务 | 容器 | 镜像 | 状态 | 端口 |
|---|---|---|---|---|
| PostgreSQL | `sentinel-b01-postgres` | `pgvector/pgvector:1.0.0-pg17` | healthy | `127.0.0.1:55432 -> 5432` |
| Redis | `sentinel-b01-redis` | `redis:7.4.12-alpine3.22` | healthy | `127.0.0.1:56379 -> 6379` |

数据验证：

```text
PostgreSQL 17.12 (Debian 17.12-1.pgdg13+1)
vector | 1.0.0
Redis PING -> PONG
redis_version:7.4.12
```

数据卷：`sentinel-ai-service-dev-pgdata`、`sentinel-ai-service-dev-redisdata`（仅本项目使用）。验证完成后保留 PostgreSQL/Redis 运行，用于后续 B02 本地开发；API/Web 应用容器已停止。

## 3. 本地服务运行验证

### 3.1 Spring Boot 业务后端（dev profile + Compose PostgreSQL）

```powershell
cd services/business-api
.\mvnw.cmd -B verify
java -jar target\sentinel-business-api-0.1.0-SNAPSHOT.jar --spring.profiles.active=dev
```

实测结果：

- 应用启动成功（Spring Boot 3.5.16，Java 21.0.12.1）。
- Flyway 自动执行 `V1__baseline.sql`：`Successfully applied 1 migration`。
- `platform_metadata` 写入：`schema_baseline=B01`；`flyway_schema_history` 显示 `1|baseline|t`。
- `GET http://127.0.0.1:8080/api/v1/health` → **200**，返回：
  `{"status":"UP","service":"business-api","version":"0.1.0-SNAPSHOT","timestamp":"..."}`。
- 请求 ID 透传：请求头 `X-Request-ID: b01-live-smoke-001`，响应头回显同值。
- `GET /actuator/health` → **200**（`{"status":"UP"}`）。
- 数据库连接为 Compose 的 PostgreSQL 17.12。

### 3.2 业务后端 nodb profile（仅骨架冒烟）

```powershell
java -jar target\sentinel-business-api-0.1.0-SNAPSHOT.jar --spring.profiles.active=nodb --server.port=8081
```

- `GET http://127.0.0.1:8081/api/v1/health` → **200**。
- 该 profile 显式排除 DataSource/JPA/Flyway/jOOQ 自动配置，仅用于无数据库环境下的基础设施冒烟；**不用于宣称 PostgreSQL/Flyway 已验证**（两者已另行通过 Compose 与 Testcontainers 验证）。

### 3.3 AI Runtime

```powershell
cd services/ai-runtime
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

- `GET http://127.0.0.1:8000/api/v1/health` → **200**：
  `{"status":"UP","service":"ai-runtime","version":"0.1.0","timestamp":"..."}`。
- 请求 ID 回显正常；pytest 4 项通过。

### 3.4 Web 开发服务器与代理链

```powershell
corepack pnpm --filter "@sentinel/web" dev
```

- `GET http://127.0.0.1:5173/` → **200**，页面标题 `Sentinel AI Service`。
- `GET http://127.0.0.1:5173/api/v1/health` → **200**（经 Vite 代理至 8080）。
- `GET http://127.0.0.1:5173/ai-api/api/v1/health` → **200**（经 Vite 代理重写至 AI Runtime 8000）。
- 使用 Playwright 访问本地页面，读取到两个服务状态标签 `["UP","UP"]`；截图：
  [evidence/b01-live-overview.png](evidence/b01-live-overview.png)。

## 4. Full Docker profile 部署验证

命令：

```powershell
docker compose -f infrastructure/docker-compose/docker-compose.yml --profile full up -d --build
```

构建结果：

- `sentinel-ai-service-dev-business-api`、`sentinel-ai-service-dev-ai-runtime`、`sentinel-ai-service-dev-web` 三个镜像均构建成功。
- 容器状态：
  - `sentinel-b01-web` Running，`127.0.0.1:4173 -> 80`
  - `sentinel-b01-business-api` Running，`127.0.0.1:8080 -> 8080`
  - `sentinel-b01-ai-runtime` healthy，`127.0.0.1:8000 -> 8000`
  - `sentinel-b01-postgres` healthy
  - `sentinel-b01-redis` healthy

路由验证（均经 Nginx 同源反代）：

| URL | 结果 |
|---|---|
| `http://127.0.0.1:8080/api/v1/health` | 200 |
| `http://127.0.0.1:8000/api/v1/health` | 200 |
| `http://127.0.0.1:4173/` | 200，返回 Web 首页 |
| `http://127.0.0.1:4173/api/v1/health` | 200 |
| `http://127.0.0.1:4173/ai-api/api/v1/health` | 200 |

Playwright 访问 full 容器页面，读取到两个 `UP` 状态标签；截图：
[evidence/b01-full-stack-overview.png](evidence/b01-full-stack-overview.png)。

> 说明：Docker Desktop 建立镜像/容器使用了基础镜像；`pgvector/pgvector:1.0.0-pg17` 与 `redis:7.4.12-alpine3.22` 已验证运行。full profile 应用镜像仅在 B01 骨架层面验证，未包含 B02+ 业务功能。

## 5. 重复执行顺序

1. `docker compose -f infrastructure/docker-compose/docker-compose.yml up -d`
2. 准备依赖：`corepack pnpm install --frozen-lockfile`；`services/ai-runtime/.venv` 按 README 安装 `requirements-dev.lock`。
3. 执行 `scripts/verify.ps1`（契约 + Maven verify + pytest + Web lint/test/build）。
4. 需要容器部署时执行 full profile，并确认 5 个服务状态与 5 个 URL。
5. 需要停止时仅停止应用容器，不要执行 `down -v`（会删除本项目数据卷）；本地 PostgreSQL/Redis 已在验证中保留。
