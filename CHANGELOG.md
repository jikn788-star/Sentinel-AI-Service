# CHANGELOG

本项目为 greenfield 新项目，变更记录从 B00 开始。日期使用本地日期（Asia/Shanghai）。

## [v0.0.1-b01] — B01 全新工程初始化（2026-12-18）

### Approved / Closed

- 项目负责人审批：**B01 有条件通过，批准进入 B02**；审批与收尾记录见 `docs/batches/B01/B01_APPROVAL_RECORD.md`。
- B01 收尾：仓库可配置文件中的默认数据库密码已移除；Compose 通过 `${POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}` 强制使用本地 `.env`（Git 忽略）；Testcontainers 密码改为运行时随机值；完成敏感信息扫描与忽略规则检查。
- B01 基线已提交并创建 annotated tag `v0.0.1-b01`；`v0.0.0-b00` 标签与历史记录保持不动。
- 远端仓库地址：`https://github.com/jikn788-star/Sentinel-AI-Service.git`；GitHub Actions 结果待首次推送后按实际记录（未运行前保持 NOT RUN）。
- Maven 全量 SCA 纳入 B02 验收前必做（`TECH_DEBT.md` TD-002）；Python TestClient/httpx 警告登记 TD-001，先评估兼容方案，不盲目升级。
- 批准进入 B02（B02-A — B02-H）；B03 不启动。

### Added

- Monorepo 根配置：`package.json`、`pnpm-workspace.yaml`、`pnpm-lock.yaml`、`.env.example`、`.gitattributes`、`.dockerignore`。
- `apps/web`：React 19 + TypeScript 5.9.3 + Vite 8.4.4 + Ant Design 6.7.4 + Tailwind 3.4.17 + Zustand + TanStack Query + React Router；系统健康总览页、Vite 代理、Vitest 测试、Playwright E2E、Dockerfile、Nginx 配置。
- `services/business-api`：Java 21 + Spring Boot 3.5.16 + Spring Modulith 1.4.14 + Security + JPA + Flyway + jOOQ 依赖；健康检查、统一错误、请求 ID、基础安全配置、`nodb` profile、Flyway 基线、Maven Wrapper、Dockerfile。
- `services/ai-runtime`：Python 3.12 + FastAPI 0.168.3 + Pydantic 2.14.4；健康检查、统一错误、请求 ID、JSON 日志、pytest、精确依赖锁文件、Dockerfile。
- `packages/contracts`：OpenAPI 3.1 契约（`business-api.v1.yaml`、`ai-runtime.v1.yaml`）及验证脚本。
- `infrastructure/docker-compose`：PostgreSQL 17 + pgvector（`pgvector/pgvector:1.0.0-pg17`）与 Redis（`redis:7.4.12-alpine3.22`）；独立项目/网络/命名卷；`full` profile 的 business-api/ai-runtime/web 容器。
- `.github/workflows/ci.yml`：contracts、backend、ai-runtime、web 四个 job；frontend E2E 使用 Playwright Chromium。
- `scripts/validate_contracts.py`、`scripts/verify.ps1`。
- `docs/batches/B01/`：任务卡、依赖锁定、部署验证、验收报告与截图证据。

### Fixed / Verified

- Docker Desktop 启动后 `docker info` 恢复；Compose 启动并验证 PostgreSQL 17.12 + pgvector 1.0.0 + Redis 7.4.12（BLK-001/002/003 解除）。
- `mvnw -B verify`：5 单元测试 + 1 Testcontainers 集成测试通过（PG 17.12、vector 1.0.0、Flyway V1）。
- AI Runtime：4 passed（1 个 TestClient/httpx 弃用警告）。
- Web：lint、Vitest 1 passed、build、Playwright E2E 1 passed；本地服务与 full Docker 页面均读到 `UP/UP`。
- 契约：2 份 OpenAPI 验证通过。
- 前端 `pnpm audit`（公开 registry）与 Python `pip-audit` 未发现已知漏洞；阶段记录见 B01 验收报告。
- TypeScript 7.0.2 被 typescript-eslint 判为不支持，已回退锁定 5.9.3；Ant Design 6 弃用属性已调整。
- B01 状态：**有条件通过（2026-12-18）**；基线提交并打标签 `v0.0.1-b01`；B02 已批准，B03 未开始。

## [v0.0.0-b00] — B00 基线（2026-12-18）

### Approved / Closed

- 项目负责人审批：**B00 有条件通过，批准进入 B01**；逐项确认与收尾记录见 `docs/b00/16_B00审批记录.md`。
- 默认技术决策按批准规划与 ADR 执行；真实平台授权、预算、生产数据、数据出境、重大架构变更继续保留待确认。
- B00 文档基线已提交，创建 Git Tag `v0.0.0-b00`。
- 保留 `docs/b00/14_B00验收报告.md` 与 `docs/b00/15_待确认事项.md` 原始记录，不覆盖历史版本。
- 更新 `PROGRESS.md`、`DECISIONS.md`、`CHANGELOG.md`、`TASKS.md`、`ROADMAP.md`、`README.md`、`AGENTS.md` 的阶段状态。

### Added

- 初始化全新独立仓库：`D:\Sentinel-AI-Service`（Git `main`，尚无提交）。
- B00 文档包：
  - `docs/b00/00_B00索引.md`
  - `docs/b00/01_项目立项书.md`
  - `docs/b00/02_产品总体PRD.md`
  - `docs/b00/03_技术总体架构.md`
  - `docs/b00/04_DDD领域划分.md`
  - `docs/b00/05_技术选型与ADR索引.md`
  - `docs/b00/06_数据安全设计.md`
  - `docs/b00/07_B00-B19任务清单.md`
  - `docs/b00/08_批次依赖关系.md`
  - `docs/b00/09_批次交付物清单.md`
  - `docs/b00/10_批次验收标准.md`
  - `docs/b00/11_工程目录设计.md`
  - `docs/b00/12_开发环境规划.md`
  - `docs/b00/13_缺口与阻塞清单.md`
  - `docs/b00/14_B00验收报告.md`
  - `docs/b00/15_待确认事项.md`
- 架构决策记录 ADR-001—ADR-015（`docs/adr/`）。
- 根目录治理与状态文件：`README.md`、`AGENTS.md`、`ROADMAP.md`、`TASKS.md`、`PROGRESS.md`、`BLOCKERS.md`、`DECISIONS.md`、`TEST_REPORT.md`、`.gitignore`、`.editorconfig`。
- 明确 AI-013「AI 客服模拟与评估实验室」的产品、架构、批次与验收范围（B05）。

### Environment observations (2026-12-18)

- Java 21.0.12.1、Maven 3.9.11、Node 22.23.1、Python 3.12.13、Git 2.53.0 可用。
- 主机 Redis 3.0.504 运行中；拟使用独立 Redis 容器。
- Docker 守护进程不可用；未发现 PostgreSQL 17 本地安装。
- 已记录 BLK-001—BLK-017。

### Not started / not included

- 未创建任何应用代码、工程脚手架、Docker Compose 文件、数据库迁移或业务功能（属于 B01+）。
- B00 尚未人工确认；B01 未开始。
- 未执行任何真实平台接入、真实模型调用或真实数据/业务验收。
