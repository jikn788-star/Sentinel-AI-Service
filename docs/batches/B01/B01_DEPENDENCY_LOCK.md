# B01 依赖版本与锁定记录

- 阶段：B01 全新工程初始化
- 日期：2026-12-18
- 状态：自检完成（以根 `TEST_REPORT.md` 的执行结果为准）
- 关联：ADR-002、ADR-003、ADR-004、ADR-005、ADR-012、ADR-016（若后续补充）

## 1. 运行环境（实测）

| 组件 | 版本 | 说明 |
|---|---|---|
| Java | 21.0.12.1（Temurin） | 可用 |
| Maven | 3.9.11（`D:\maven3`） | B01 使用 Maven Wrapper 锁定 3.9.11 |
| Node.js | v22.23.1 | 可用 |
| pnpm | 12.29.0（Corepack） | 根 `package.json` 指定 `packageManager` |
| Python | 3.12.13 | 可用 |
| Docker | 29.6.1 / Compose v5.3.0 | B01 开始时不可用，后通过启动 Docker Desktop 恢复 |
| PostgreSQL | 17.12 | Compose 容器实际版本 |
| pgvector | 1.0.0 | `pg_extension` 实际版本 |
| Redis | 7.4.12 | 独立 Compose 容器实际版本 |

## 2. Java 业务后端依赖

| 组件 | 版本 | 锁定方式 |
|---|---|---|
| Spring Boot | 3.5.16 | `pom.xml` parent |
| Spring Framework | 6.2.19 | 由 Spring Boot BOM 管理 |
| Spring Modulith | 1.4.14 | `spring-modulith-bom` import |
| Hibernate ORM | 6.6.53.Final | 由 Spring Boot BOM 管理 |
| Flyway | 11.7.2 | 由 Spring Boot BOM 管理 |
| jOOQ | 3.19.35 | 由 Spring Boot BOM 管理 |
| PostgreSQL JDBC | 42.7.11 | 由 Spring Boot BOM 管理 |
| Testcontainers | 1.21.4 | 由 Spring Boot BOM 管理 |
| ArchUnit | 1.5.1 | `pom.xml` property |
| Maven Wrapper | 3.3.4，Maven 3.9.11 | `.mvn/wrapper/maven-wrapper.properties` |
| Java | 21 | `maven.compiler.release` / parent java.version |

锁定机制：父 POM + BOM 管理传递依赖；直接插件/依赖版本显式声明；Maven Wrapper 固定 Maven 版本；实际构建产物为 `services/business-api/target/sentinel-business-api-0.1.0-SNAPSHOT.jar`。

## 3. 前端依赖（精确版本）

来源：`apps/web/package.json` 与根 `pnpm-lock.yaml`（`pnpm install --frozen-lockfile` 验证）。

运行依赖：

- React 19.3.1、React DOM 19.3.1
- Ant Design 6.7.4、@ant-design/icons 6.3.4
- React Router DOM 7.18.8
- Zustand 5.1.0、@tanstack/react-query 5.108.7
- ECharts 6.1.0
- @tiptap/react 3.35.2、@tiptap/starter-kit 3.35.2、@tiptap/pm 3.35.2

开发/测试依赖：

- TypeScript 5.9.3（**不使用 TypeScript 7**：typescript-eslint 8.76.0 的 peer 范围为 `<6.1.0`，已验证 5.9.3 兼容）
- Vite 8.4.4、@vitejs/plugin-react 6.3.1
- Vitest 5.1.2、jsdom 31.3.0
- @testing-library/react 16.3.3、@testing-library/jest-dom 8.0.0、@testing-library/user-event 14.6.15
- @playwright/test 1.66.0（Chromium 160.0.8195.19）
- ESLint 10.17.0、typescript-eslint 8.76.0、eslint-plugin-react-hooks 7.1.1、eslint-plugin-react-refresh 0.5.8
- Tailwind CSS 3.4.17（选择 v3 并关闭 preflight，避免与 Ant Design 样式冲突；v4 未在本批引入）
- PostCSS 8.5.35、Autoprefixer 10.7.1
- Node 类型 22.20.8、React 类型 19.3.4 / 19.3.0

锁定机制：`packageManager=pnpm@12.29.0`、精确直接依赖声明、根 `pnpm-lock.yaml`、CI 使用 `pnpm install --frozen-lockfile`。

## 4. Python AI Runtime 依赖

锁定文件：

- `services/ai-runtime/requirements.lock`：运行时依赖（含传递依赖，精确版本）
- `services/ai-runtime/requirements-dev.lock`：运行时 + 测试/契约验证工具

关键版本：

- FastAPI 0.168.3
- Starlette 1.10.0
- Uvicorn 0.58.0
- Pydantic 2.14.4、pydantic-settings 2.16.4
- pytest 9.2.0
- httpx 0.29.0（FastAPI TestClient 当前会给出弃用警告，测试通过）
- openapi-spec-validator 0.9.0、PyYAML 6.0.5
- Python 3.12.13

生成方式：在干净虚拟环境中 `pip install -e .` / `pip install -e '.[dev]'` 后用 `pip freeze --exclude-editable` 生成锁文件。CI/部署安装使用锁文件，不使用浮动版本。

## 5. 容器与基础设施镜像

| 用途 | 镜像 | 备注 |
|---|---|---|
| PostgreSQL 17 + pgvector | `pgvector/pgvector:1.0.0-pg17` | 已验证 PostgreSQL 17.12 + vector 1.0.0 |
| Redis | `redis:7.4.12-alpine3.22` | 已验证 PONG 与版本 7.4.12 |
| 业务后端正向/构建 | `maven:3.9.11-eclipse-temurin-21`、`eclipse-temurin:21-jre` | 用于 full profile |
| AI Runtime | `python:3.12.13-slim` | 用于 full profile |
| Web | `node:22.23.1-alpine`、`nginx:1.29.0-alpine` | 用于 full profile |

Docker Compose 项目名：`sentinel-ai-service-dev`；独立网络与命名卷 `sentinel-ai-service-dev-pgdata`、`sentinel-ai-service-dev-redisdata`。未触碰主机既有容器/卷/数据库（主机原有 `sentinel-*` 容器未做任何操作）。

## 6. 兼容性验证结果摘要

| 检查 | 命令/证据 | 结果 |
|---|---|---|
| Spring/Java 构建与单测 | `services/business-api/mvnw -B verify` | 通过（5 单元测试 + 1 集成测试） |
| PostgreSQL 17 + pgvector 集成 | Testcontainers `pgvector/pgvector:1.0.0-pg17` | 通过（PG 17.12、vector 1.0.0、Flyway V1） |
| 前端 peer 检查 | `corepack pnpm peers check` | 通过（已将 TypeScript 从 7.0.2 调整为 5.9.3） |
| 前端 lint/test/build | `corepack pnpm lint/test/build` | 通过 |
| 前端 E2E | Playwright Chromium | 通过 |
| AI Runtime 测试 | `python -m pytest` | 4 passed |
| 契约验证 | `scripts/validate_contracts.py` | 通过（2 份 OpenAPI） |
| Compose 依赖服务 | `docker compose up -d`，SQL/Redis 校验 | 通过（PG 17.12 / vector 1.0.0 / Redis 7.4.12） |
| Full Docker profile | `docker compose --profile full up -d --build` | 见 B01 部署验证与 TEST_REPORT |

> 版本调整记录：TypeScript 7.0.2 被 typescript-eslint 8.76.0 判为不支持；回退到 5.9.3 后 peer 检查通过。Ant Design 6 的 `Space direction` 与 `Alert message` 已改为 `orientation` 与 `title`，测试无弃用警告（除 FastAPI TestClient 的 httpx 提示外）。
