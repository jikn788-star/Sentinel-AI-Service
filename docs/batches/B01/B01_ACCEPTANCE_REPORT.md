# B01 全新工程初始化 — 验收报告

- 批次：B01
- 日期：2026-12-18
- 状态：**自检通过（本地环境），待人工验收**（本报告为验收前自检记录；2026-12-18 后续审批为有条件通过，见 [B01_APPROVAL_RECORD.md](B01_APPROVAL_RECORD.md)）
- 结论建议：接受 B01 交付并进入 B02；两项未执行/未远端验证事项记录如下，不影响 B01 工程初始化结论
- 未开始：B02（按批次门控，等待本报告确认）

## 1. 验收标准对照（来自 `docs/b00/10_批次验收标准.md`）

| 验收项 | 结果 | 证据 |
|---|---|---|
| 三个服务骨架可构建 | 通过 | `services/business-api` Maven verify；`apps/web` lint/test/build；`services/ai-runtime` pytest |
| 单元测试与健康检查通过 | 通过 | Maven 5 单元测试 + 1 集成测试；Web Vitest 1 通过；AI pytest 4 通过；健康接口实测 200 |
| OpenAPI 基础契约可用 | 通过 | 2 份 OpenAPI 3.1 文档经 `validate_contracts.py` 验证 |
| CI 通过 | **部分：本地等价流水线通过；远端未执行** | `.github/workflows/ci.yml` 已配置；契约/后端/AI/Web 本地命令均通过；GitHub Actions 远端未运行（BLK-012 无远程仓库） |
| 依赖版本锁定 | 通过 | `pom.xml` + BOM、Maven Wrapper、`pnpm-lock.yaml`、`requirements.lock`/`requirements-dev.lock`、固定 Docker 镜像标签 |
| 许可证/漏洞检查有记录 | **部分** | 前端 `pnpm audit --prod --registry=https://registry.npmjs.org/`：无已知漏洞；Web 生产依赖许可证：MIT 128、BSD-3-Clause 1、0BSD 1、Apache-2.0 1；Python `pip-audit` runtime/dev：无已知漏洞；Maven 全量 SCA/许可证报告未执行，见“遗留项” |
| Compose 启动 PostgreSQL 17 + pgvector 与独立 Redis | 通过 | PG 17.12、`vector` 1.0.0、Redis 7.4.12 PONG；容器 healthy |
| 环境不可用时记录实际错误 | 通过 | B00 记录 Docker/DB 阻塞；B01 启动 Docker Desktop 后恢复，未破坏既有资源 |
| 部署验证 | 通过 | 本地 dev 服务链 + Compose 数据层 + full profile 三应用容器均验证；URL 均 200；Playwright 读到 `UP/UP` |
| 不实现 B02+ 业务功能 | 通过 | 无认证/租户/店铺/知识库/模型网关/工作台等业务实现；只有健康与基础设施 |
| 不伪造授权/接入/测试/指标 | 通过 | 无真实平台/模型/数据接入；模拟仅用于系统健康，未宣称任何真实业务结果 |

## 2. 实测结果摘要

### 2.1 后端

- `mvnw -B verify` → **BUILD SUCCESS**
  - `ApplicationModulesTest` 1/1
  - `HealthControllerTest` 3/3
  - `ArchitectureTest` 1/1
  - `PostgresMigrationIT` 1/1（Testcontainers：PostgreSQL 17.12 + pgvector 1.0.0 + Flyway V1）
- 实库验证（Compose PG）：
  - Flyway V1 迁移成功；`platform_metadata` 中 `schema_baseline=B01`
  - `/api/v1/health` 200；请求 ID 回显；`/actuator/health` 200
  - `nodb` profile 冒烟 200（仅作无 DB 骨架验证，不替代数据库验收）

### 2.2 AI Runtime

- `python -m pytest` → **4 passed, 1 warning**
  - warning 为 Starlette TestClient 使用 httpx 的弃用提示；不影响测试结果；后续升级测试依赖时处理
- 本地 uvicorn `/api/v1/health` 200；请求 ID 透传/生成；未知路由统一错误结构 404

### 2.3 Web

- `corepack pnpm lint` → 通过
- `corepack pnpm test` → Vitest 1 passed
- `corepack pnpm build` → 构建成功（产物 `dist/`）
  - 提示：单 JS chunk 约 686 kB 超过 Vite 500 kB 警告阈值；B01 不阻断，后续按 B06 拆分
- `corepack pnpm e2e` → Playwright 1 passed（Chromium）
- 真实服务联调：Vite 代理 `/api` 与 `/ai-api` 均 200；Playwright 读取服务标签 `["UP","UP"]`

### 2.4 Docker / Compose

- 数据层：`pgvector/pgvector:1.0.0-pg17`、`redis:7.4.12-alpine3.22`，healthy。
- full profile：business-api、ai-runtime、web 镜像均构建成功；5 个容器/服务运行状态正常；Web 4173、API 8080/8000、Nginx 代理两路 health 均 200；页面 screenshot 见 [evidence/b01-full-stack-overview.png](evidence/b01-full-stack-overview.png)。
- 主截图另见 [evidence/b01-live-overview.png](evidence/b01-live-overview.png)。

### 2.5 依赖安全/许可证

- 前端 `pnpm audit --prod --registry=https://registry.npmjs.org/` → **No known vulnerabilities found**（默认镜像地址缺少 audit 端点，已用公开 registry 复核）。
- 前端 `pnpm --filter @sentinel/web licenses list --prod --json` → 131 个生产包：MIT 128、BSD-3-Clause 1、0BSD 1、Apache-2.0 1。
- Python `pip-audit -r requirements.lock` / `requirements-dev.lock` → **No known vulnerabilities found**。
- Maven 直接依赖由 Spring Boot BOM 管理并锁定；全量第三方漏洞 SCA 报告尚未执行（见遗留项）。

## 3. 遗留项与风险（不阻塞 B01 自检结论）

1. **远程 CI 未执行**：仓库尚无远程 GitHub 仓库/Runner（BLK-012）；工作流文件已建立，命令与本地验证一致。远程仓库启用后需运行一次并补记录。
2. **Maven 全量 SCA 未执行**：B01 已锁定版本并通过构建/测试；依赖漏洞数据库扫描建议在 CI/安全批次（B18 前）补充。前端与 Python 已执行基础审计。
3. **Web 构建 chunk 大小警告**：当前仅系统总览页，包含 Ant Design 全量依赖；B06 工作台会做路由级拆分。
4. **Starlette TestClient httpx 弃用警告**：工具链警告，测试通过；后续升级测试客户端依赖。
5. **应用级认证/租户隔离未实现**：按 B01 范围保留到 B02；当前 Security 仅公开 health，其余要求认证，非真实登录系统。
6. **本地环境注意**：本机 `pnpm` PATH shim 不可用，使用 `corepack pnpm`；B01 已将 12.29.0 固定为 `packageManager`；建议后续开发者执行 `corepack enable`。
7. **Docker Desktop**：为执行 B01 验证已启动并验证；未删除/修改既有容器/卷。PostgreSQL/Redis 容器保留运行，应用容器验证后停止。

## 4. 影响分析

- 上述遗留项均为非阻塞：B01 目标（工程基础设施）已由本地构建、测试、数据库集成、Compose 与 full Docker 部署验证覆盖。
- 若组织要求“远端 CI 必须已运行”作为 B01 放行硬条件，请先完成远程仓库配置（BLK-012）后复核；否则可带条件接受并进入 B02。

## 5. 验收建议

- 建议验收结论：**B01 通过（本地自检通过；远端 CI 与 Maven 全量 SCA 作为后续补证项）**。
- 下一步：**B02 认证、租户、组织、用户、权限、店铺**；B02 开始前维持当前仓库状态（B01 变更尚未提交为 Git 提交；B00 标签 `v0.0.0-b00` 保持不变）。

## 6. 证据索引

- [TEST_REPORT.md](../../../TEST_REPORT.md)
- [B01_DEPLOYMENT_VERIFICATION.md](B01_DEPLOYMENT_VERIFICATION.md)
- [B01_DEPENDENCY_LOCK.md](B01_DEPENDENCY_LOCK.md)
- [B01_TASK_CARD.md](B01_TASK_CARD.md)
- [evidence/b01-live-overview.png](evidence/b01-live-overview.png)
- [evidence/b01-full-stack-overview.png](evidence/b01-full-stack-overview.png)
