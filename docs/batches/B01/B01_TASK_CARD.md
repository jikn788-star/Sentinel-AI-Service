# B01 全新工程初始化 — 任务卡

- 批次：B01
- 名称：全新工程初始化
- 日期：2026-12-18
- 状态：**有条件通过（2026-12-18）；审批记录见 `B01_APPROVAL_RECORD.md`；B02 已批准**
- 依据：`docs/b00/07_B00-B19任务清单.md`、`docs/b00/08_批次依赖关系.md`、`docs/b00/09_批次交付物清单.md`、`docs/b00/10_批次验收标准.md`、ADRs
- 前置：B00 有条件通过，标签 `v0.0.0-b00`（提交 `380a2ab`）

## 1. 本批次范围

B01 只建设独立、可运行、可测试、可部署的工程基础设施：

- Monorepo 结构与基础工程配置
- React 19 + TypeScript + Vite + Ant Design 前端骨架（仅系统健康总览）
- Java 21 + Spring Boot 3.5.16 业务后端骨架（仅健康检查、统一错误、请求 ID、基础安全配置）
- Python 3.12 + FastAPI AI Runtime 骨架（仅健康检查、统一错误、请求 ID、结构化日志）
- OpenAPI 3.1 公共契约
- Docker Compose 独立开发环境（PostgreSQL 17 + pgvector、Redis；可选 full profile 应用容器）
- GitHub Actions CI 配置
- 依赖版本锁定机制
- 开发/测试/验证脚本与文档

**未实现（按批次纪律保留到 B02+）**：认证、租户、组织、用户、权限、店铺、审计业务；AI 模型网关/Provider；知识库；AI-013 实验室；工作台；平台连接器；自动接待等任何客服业务功能。

## 2. B01 任务执行清单

| 任务 | 内容 | 结果 | 证据 |
|---|---|---|---|
| B01-T01 | 工程目录、治理配置、确认无旧代码 | 完成 | 仓库结构、`.gitignore`、`.editorconfig`、`.gitattributes`、B00 基线 `380a2ab` |
| B01-T02 | `apps/web` 前端骨架 | 完成 | `apps/web/`；`pnpm lint/test/build` 通过；Playwright E2E 通过 |
| B01-T03 | `services/business-api` 后端骨架 | 完成 | `pom.xml`、`mvnw`、Spring Boot 主类、健康/错误/请求 ID/安全配置；`mvnw verify` 通过 |
| B01-T04 | `services/ai-runtime` AI Runtime 骨架 | 完成 | `app/`、`pyproject.toml`、锁文件；`pytest` 4 passed |
| B01-T05 | 公共契约 | 完成 | `packages/contracts/openapi/*.yaml`；`validate_contracts.py` 验证 2 份通过 |
| B01-T06 | Compose 独立环境 | 完成 | `infrastructure/docker-compose/docker-compose.yml`；PG 17.12 + vector 1.0.0 + Redis 7.4.12 验证通过；full profile 构建与运行通过 |
| B01-T07 | CI | 配置完成，本地等价流水线通过 | `.github/workflows/ci.yml`；本地执行契约/后端/AI/Web 对应命令均通过；远端 GitHub Actions 未运行（BLK-012 无远程仓库） |
| B01-T08 | Flyway 基线/PG17/pgvector | 完成 | `V1__baseline.sql`；Testcontainers 集成测试 + Compose 实库验证通过（Flyway V1、`platform_metadata`、`vector` 扩展） |
| B01-T09 | 测试与质量基线 | 完成 | JUnit 5 / Spring Modulith / ArchUnit / Vitest / Playwright / pytest；结果见 `TEST_REPORT.md` |
| B01-T10 | 版本兼容性验证与锁定 | 完成（记录见依赖文档） | `pom.xml` + BOM、`pnpm-lock.yaml`、`requirements*.lock`、Docker 镜像标签；TypeScript 7→5.9.3 兼容性调整 |
| B01-T11 | 测试/部署验证与验收报告 | 完成（待人工验收） | `B01_DEPLOYMENT_VERIFICATION.md`、`B01_ACCEPTANCE_REPORT.md`、`TEST_REPORT.md` |

## 3. 关键实现说明

- **业务后端**：Spring Boot 3.5.16 + Spring Modulith 1.4.14；`shared` 模块为 OPEN，当前仅有 `health` 模块；`ApplicationModulesTest` 与 `ArchitectureTest` 保证 B01 模块边界。B01 只公开 `/api/v1/health` 与 Actuator health/info；其他路由在 B01 的 Security 配置下默认要求认证（B02 实现真正认证）。提供 `nodb` profile 供无数据库环境下的骨架冒烟，**不用于替代 PostgreSQL 验收**。
- **Flyway**：`V1__baseline.sql` 启用 `vector` 扩展并创建 `platform_metadata`，记录 `schema_baseline=B01`；未创建任何 B02 业务表。
- **AI Runtime**：FastAPI `create_app()` 工厂 + 统一错误/请求 ID/JSON 日志；`requirements.lock` 与 `requirements-dev.lock` 精确锁定；不包含 B03 模型网关逻辑。
- **前端**：React 19 + TypeScript 5.9.3 + Vite 8.4.4 + Ant Design 6.7.4 + Tailwind 3.4.17；只提供系统健康总览与自动刷新开关；通过 Vite 代理访问业务后端与 AI Runtime；Ant Design 6 API 已按弃用提示调整（`Space orientation`、`Alert title`）。
- **契约**：OpenAPI 3.1；B01 仅健康端点；错误响应统一 `code/message/requestId/details`；请求 ID 支持透传与生成。
- **Docker**：开发默认只启动 PostgreSQL 与 Redis；`--profile full` 额外构建并运行 business-api、ai-runtime、web（Nginx 反代）；未触碰主机既有 `sentinel-*` 容器。
- **依赖锁定调整**：TypeScript 初始 7.0.2 被 typescript-eslint 8.76.0 拒绝，已回退并锁定 5.9.3；详情见 `B01_DEPENDENCY_LOCK.md`。
- **环境处理**：B01 开始时 Docker 守护进程不可用；按用户授权检查后启动 Docker Desktop，`docker info` 恢复；未删除/覆盖任何既有容器、卷或数据库。主机 Redis 3.0.504 未复用。

## 4. 主要交付物

- 根配置：`package.json`、`pnpm-workspace.yaml`、`pnpm-lock.yaml`、`.env.example`、`.editorconfig`、`.gitignore`、`.gitattributes`、`.dockerignore`
- 前端：`apps/web/`（含 `Dockerfile`、`nginx.conf`、测试、E2E）
- 后端：`services/business-api/`（含 `pom.xml`、`mvnw`、`src/`、`Dockerfile`、测试）
- AI：`services/ai-runtime/`（含 `pyproject.toml`、`requirements*.lock`、`app/`、`tests/`、`Dockerfile`）
- 契约：`packages/contracts/`
- 基础设施：`infrastructure/docker-compose/`
- CI：`.github/workflows/ci.yml`
- 脚本：`scripts/validate_contracts.py`、`scripts/verify.ps1`
- 证据：`docs/batches/B01/evidence/`

## 5. 未完成/未执行项（如实记录）

- GitHub Actions 远端流水线未运行：本地无远程仓库/Runner（BLK-012）；本地等价命令已通过。
- Maven 全量第三方漏洞扫描未执行；已执行前端 `pnpm audit`（公开 registry，无已知漏洞）与 Python `pip-audit`（runtime/dev，无已知漏洞），并在依赖文档记录许可证概况。Java 依赖由 Spring Boot BOM 管理并锁定，后续在 CI/安全阶段补充 SCA 报告。
- 无 B02 业务功能、无真实平台/模型/数据接入，符合 B01 边界。
- 应用级认证、租户隔离、业务 API 均为 B02 范围。

## 6. 验收申请

请审阅 [B01_ACCEPTANCE_REPORT.md](B01_ACCEPTANCE_REPORT.md) 与 [B01_DEPLOYMENT_VERIFICATION.md](B01_DEPLOYMENT_VERIFICATION.md)。项目负责人已于 2026-12-18 给出 **B01 有条件通过，批准进入 B02**；审批条件与收尾结果见 [B01_APPROVAL_RECORD.md](B01_APPROVAL_RECORD.md)。B02 已批准；B03 未开始。
