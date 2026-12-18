# Sentinel AI Service

面向电商客服外包行业的 AI 客服生产力平台。

- 项目根目录：`D:\Sentinel-AI-Service`
- 仓库性质：greenfield 独立 Git 仓库（`main`）
- B00 基线：有条件通过（2026-12-18），已提交并打标签 `v0.0.0-b00`
- B01 基线：有条件通过（2026-12-18），已提交并打标签 `v0.0.1-b01`
- 当前状态：**B02 已批准，按 B02-A — B02-H 执行；B03 未开始**
- 远端仓库：`https://github.com/jikn788-star/Sentinel-AI-Service.git`
- 不包含任何真实客服业务功能、真实平台接入、真实模型调用或客户数据（B02 进行中）

## 当前入口

- 研发规范：[AGENTS.md](AGENTS.md)
- 路线图：[ROADMAP.md](ROADMAP.md)
- 当前任务：[TASKS.md](TASKS.md)
- 进度：[PROGRESS.md](PROGRESS.md)
- 阻塞台账：[BLOCKERS.md](BLOCKERS.md)
- 决策台账：[DECISIONS.md](DECISIONS.md)
- 测试报告：[TEST_REPORT.md](TEST_REPORT.md)
- B00 审批记录：[docs/b00/16_B00审批记录.md](docs/b00/16_B00审批记录.md)
- B01 任务卡：[docs/batches/B01/B01_TASK_CARD.md](docs/batches/B01/B01_TASK_CARD.md)
- B01 依赖锁定：[docs/batches/B01/B01_DEPENDENCY_LOCK.md](docs/batches/B01/B01_DEPENDENCY_LOCK.md)
- B01 验收报告：[docs/batches/B01/B01_ACCEPTANCE_REPORT.md](docs/batches/B01/B01_ACCEPTANCE_REPORT.md)
- B01 审批记录：[docs/batches/B01/B01_APPROVAL_RECORD.md](docs/batches/B01/B01_APPROVAL_RECORD.md)
- 技术债务台账：[TECH_DEBT.md](TECH_DEBT.md)
- 公共契约：[packages/contracts/README.md](packages/contracts/README.md)

## 工程结构（B01）

```text
apps/web/                    React 19 + TypeScript + Vite 前端（系统健康总览）
services/business-api/       Java 21 + Spring Boot 3.5.16 模块化单体（B01 骨架）
services/ai-runtime/         Python 3.12 + FastAPI AI Runtime（B01 骨架）
packages/contracts/          OpenAPI 3.1 公共契约
infrastructure/docker-compose/   PostgreSQL 17 + pgvector、Redis、full profile 应用容器
scripts/                     契约验证、PowerShell 验证脚本
docs/                        B00 基线、ADR、B01 批次文档、测试证据
.github/workflows/ci.yml     契约/后端/AI/前端 CI
```

B01 仅包含健康检查、统一错误结构、请求 ID、日志/安全基础配置、契约、Docker/CI/测试工程设施。B02 及之后的业务模块尚未实现。

## B01 快速开始

### 前置

- Java 21、Maven Wrapper（仓库内 `mvnw` / `mvnw.cmd`）
- Node.js 22 + Corepack（`packageManager` 指定 pnpm 12.29.0）
- Python 3.12
- Docker Desktop / Docker Compose

本机如果 `pnpm` 命令不可用，使用 `corepack pnpm`（B01 在本机环境即采用此方式）。

### 1. 数据基础设施（PostgreSQL 17 + pgvector、Redis 7.4）

```powershell
copy .env.example .env
# 编辑 .env：设置 POSTGRES_PASSWORD 与 SPRING_DATASOURCE_PASSWORD（同一本地密码；不要提交 .env）
docker compose --env-file .env -f infrastructure/docker-compose/docker-compose.yml up -d
docker compose --env-file .env -f infrastructure/docker-compose/docker-compose.yml ps
```

验证：

```powershell
docker exec sentinel-b01-postgres psql -U sentinel_app -d sentinel_ai -Atc "SELECT version();"
docker exec sentinel-b01-postgres psql -U sentinel_app -d sentinel_ai -Atc "SELECT extname, extversion FROM pg_extension WHERE extname='vector';"
docker exec sentinel-b01-redis redis-cli ping
```

### 2. 本地运行各服务

业务后端（默认 `dev` profile 连接本项目的 Compose PostgreSQL）：

```powershell
cd services\business-api
.\mvnw.cmd -B verify
java -jar target\sentinel-business-api-0.1.0-SNAPSHOT.jar --spring.profiles.active=dev
# http://127.0.0.1:8080/api/v1/health
```

无数据库依赖的 B01 骨架冒烟（**仅用于基础设施验证，不用于替代数据库验收**）：

```powershell
java -jar target\sentinel-business-api-0.1.0-SNAPSHOT.jar --spring.profiles.active=nodb --server.port=8081
```

AI Runtime：

```powershell
cd services\ai-runtime
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.lock
.\.venv\Scripts\python.exe -m pytest
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
# http://127.0.0.1:8000/api/v1/health
```

Web：

```powershell
corepack pnpm install --frozen-lockfile
corepack pnpm --filter "@sentinel/web" dev
# http://127.0.0.1:5173/
```

Vite 开发代理将 `/api` 转发到业务后端，将 `/ai-api` 转发到 AI Runtime。

### 3. Full Docker profile（可选）

```powershell
docker compose --env-file .env -f infrastructure/docker-compose/docker-compose.yml --profile full up -d --build
# Web: http://127.0.0.1:4173/
# Business API: http://127.0.0.1:8080/api/v1/health
# AI Runtime: http://127.0.0.1:8000/api/v1/health
docker compose --env-file .env -f infrastructure/docker-compose/docker-compose.yml --profile full down
```

不要使用 `down -v`，除非明确确认要删除本项目专用的 PostgreSQL/Redis 数据卷。B01 未触碰主机既有容器、卷与数据库。

## 测试与验证

```powershell
# OpenAPI 契约
services\ai-runtime\.venv\Scripts\python.exe scripts\validate_contracts.py

# 业务后端（含 Testcontainers PostgreSQL 17 + pgvector 集成测试）
cd services\business-api; .\mvnw.cmd -B verify

# AI Runtime
cd services\ai-runtime; .\.venv\Scripts\python.exe -m pytest

# Web
corepack pnpm --filter "@sentinel/web" lint
corepack pnpm --filter "@sentinel/web" test
corepack pnpm --filter "@sentinel/web" build
corepack pnpm --filter "@sentinel/web" e2e

# 或本地一键（在仓库根目录）
.\scripts\verify.ps1
```

详细结果与证据见 [TEST_REPORT.md](TEST_REPORT.md) 与 [B01 验收报告](docs/batches/B01/B01_ACCEPTANCE_REPORT.md)。

## 版本锁定

- Java：Spring Boot 3.5.16 parent + Spring Modulith 1.4.14 BOM；Maven 3.9.11 Wrapper。
- Web：精确直接依赖 + 根 `pnpm-lock.yaml`，CI 使用 `--frozen-lockfile`。
- AI Runtime：`requirements.lock` / `requirements-dev.lock`（exact pins）。
- Docker：镜像标签固定（见 B01 依赖锁定文档）。
- 兼容性验证记录与调整原因见 [B01 依赖锁定](docs/batches/B01/B01_DEPENDENCY_LOCK.md)。

## 边界与安全规则

1. 全新独立项目，不修改、复用或依赖现有 CRM 及其他历史项目。
2. B01 不实现 B02+ 业务功能；不得提前宣称后续批次完成。
3. Mock/合成数据/真实数据必须区分；不得伪造授权、接入、测试结果或业务指标。
4. 真实平台授权、预算支出、生产数据、数据出境、重大架构变更必须人工确认。
5. 密钥不进入代码、文档、日志或聊天；`.env`、`inputs/` 不入 Git。

完整批次规划见 [B00 文档索引](docs/b00/00_B00索引.md)。
