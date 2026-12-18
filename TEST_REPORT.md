# TEST_REPORT — 测试与验证报告

- 更新：2026-12-18
- 当前阶段：**B01 有条件通过（2026-12-18）；B02 已批准，按 B02-A — B02-H 执行**
- 下一阶段：B02（已批准）
- 测试环境：Windows + PowerShell；`D:\Sentinel-AI-Service`
- 说明：B00 历史记录保留在文末；B01 验证均已实际执行。远端 GitHub Actions 尚未运行（BLK-012）。

## 1. B01 测试结果总览

| 范围 | 命令 | 结果 | 证据/备注 |
|---|---|---|---|
| OpenAPI 契约 | `services\ai-runtime\.venv\Scripts\python.exe scripts\validate_contracts.py` | **通过** | 2 份契约：business-api、ai-runtime，各含 `/api/v1/health` |
| Java 单元/架构测试 | `services\business-api\mvnw -B verify` | **通过** | 5 个单元测试（ApplicationModules 1、HealthController 3、Architecture 1） |
| Java 集成测试 | 同上（Failsafe + Testcontainers） | **通过** | 1 个 `PostgresMigrationIT`：PostgreSQL 17.12 + vector 1.0.0 + Flyway V1 |
| AI Runtime | `python -m pytest` | **通过** | 4 passed, 1 warning（TestClient/httpx 弃用提示） |
| Web lint | `corepack pnpm --filter "@sentinel/web" lint` | **通过** | ESLint 无错误 |
| Web 单元测试 | `corepack pnpm --filter "@sentinel/web" test` | **通过** | Vitest 1 passed（两个健康接口渲染） |
| Web 构建 | `corepack pnpm --filter "@sentinel/web" build` | **通过** | Vite 8.4.4 构建成功；存在 >500 kB chunk 提示 |
| Web E2E | `corepack pnpm --filter "@sentinel/web" e2e` | **通过** | Playwright 1 passed（Chromium 160.0.8195.19） |
| 本地一键 | `.\scripts\verify.ps1` | **通过** | 契约 + Maven verify + pytest + Web lint/test/build 全部通过，退出码 0 |
| Compose 数据层 | `docker compose ... up -d` + SQL/Redis 校验 | **通过** | PostgreSQL 17.12、pgvector 1.0.0、Redis 7.4.12 |
| 本地联调 | 启动 8080/8000/5173 并访问代理 | **通过** | 业务/AI/两路代理均 200；Playwright 读到 `["UP","UP"]` |
| Full Docker profile | `docker compose --profile full up -d --build` | **通过** | 3 个应用镜像构建成功、5 个服务运行；Nginx 两路代理均 200；Playwright 截图证据 |
| 前端依赖审计 | `pnpm audit --prod --registry=https://registry.npmjs.org/` | **通过** | No known vulnerabilities（默认镜像端点缺失，已用公开 registry 复核） |
| 前端许可证 | `pnpm --filter @sentinel/web licenses list --prod --json` | **已记录** | MIT 128、BSD-3-Clause 1、0BSD 1、Apache-2.0 1 |
| Python 依赖审计 | `pip-audit -r requirements.lock` / `requirements-dev.lock` | **通过** | No known vulnerabilities found |
| 远端 CI | GitHub Actions | **未执行** | 无远程仓库/Runner（BLK-012）；本地等价命令均通过 |
| Maven 全量 SCA | OWASP dependency-check 等 | **未执行** | 版本已锁定；建议在 CI/安全阶段补充（非 B01 阻塞项） |

## 2. Java 业务后端验证详情

```text
mvnw -B verify
[INFO] Tests run: 1 ... ApplicationModulesTest
[INFO] Tests run: 3 ... HealthControllerTest
[INFO] Tests run: 1 ... ArchitectureTest
[INFO] Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
[INFO] Tests run: 1 ... PostgresMigrationIT
[INFO] BUILD SUCCESS
```

实测验证：

- Spring Boot 3.5.16 / Java 21.0.12.1 / Spring Modulith 1.4.14 / ArchUnit 1.5.1。
- Testcontainers 镜像 `pgvector/pgvector:1.0.0-pg17`：PG 17.12、`vector` 1.0.0、Flyway V1。
- Compose 实库：`V1__baseline.sql` 成功应用；`platform_metadata`：`schema_baseline=B01`；`flyway_schema_history`：`1|baseline|t`。
- 运行健康接口：`GET /api/v1/health` 200；`GET /actuator/health` 200；`X-Request-ID` 回显。
- `nodb` profile（8081）健康接口 200；仅用于无 DB 骨架冒烟，不替代数据库验收。
- 安全基线：B01 只公开 health（及 actuator health/info）；其他路由默认要求认证；无真实用户系统（B02 实施）。

## 3. AI Runtime 验证详情

```text
4 passed, 1 warning in 0.42s
```

- 健康接口返回 `{"status":"UP","service":"ai-runtime","version":"0.1.0","timestamp":...}`。
- 请求 ID 支持透传与自动生成；未知路由统一错误结构（`HTTP_404`、`requestId`）。
- 警告：FastAPI/Starlette TestClient 使用 httpx 的弃用提示；不影响通过结果，后续升级测试客户端依赖。
- Python 3.12.13、FastAPI 0.168.3、Pydantic 2.14.4、Uvicorn 0.58.0；详细锁文件见 `services/ai-runtime/requirements*.lock`。

## 4. Web 验证详情

- `corepack pnpm peers check`：No peer dependency issues（TypeScript 7 被 typescript-eslint 拒绝后，回退锁定 5.9.3）。
- `corepack pnpm lint`：通过。
- `corepack pnpm test`：`src/App.test.tsx` 1 passed；服务健康接口渲染验证通过。
- `corepack pnpm build`：通过；`dist/` 生成（index.html + CSS 4.32 kB + JS 686.36 kB，gzip 220 kB）；有 chunk 大小警告，非错误。
- `corepack pnpm e2e`：通过（Playwright 1 passed；页面通过 route mock 验证布局与服务卡）。
- 真实联调：启动 Vite dev、business-api、ai-runtime；请求 `/api/v1/health` 与 `/ai-api/api/v1/health` 均 200；Playwright 实际页面读到两枚 `UP` 标签，截图 `docs/batches/B01/evidence/b01-live-overview.png`。

## 5. Docker / Compose 验证详情

数据层（默认）：

```text
PostgreSQL 17.12 (Debian 17.12-1.pgdg13+1)
pg_extension: vector | 1.0.0
Redis: PONG, redis_version:7.4.12
```

full profile：

- 镜像构建成功：`sentinel-ai-service-dev-business-api`、`sentinel-ai-service-dev-ai-runtime`、`sentinel-ai-service-dev-web`。
- 容器：web(4173)、business-api(8080)、ai-runtime(8000, healthy)、postgres(55432, healthy)、redis(56379, healthy)。
- URL：`http://127.0.0.1:4173/` 200；`/api/v1/health` 200；`/ai-api/api/v1/health` 200。
- Playwright 读取 `["UP","UP"]`；截图 `docs/batches/B01/evidence/b01-full-stack-overview.png`。
- 验证后停止 business-api/ai-runtime/web 容器；PostgreSQL 与 Redis 保留运行供后续开发。未使用 `down -v`。

## 6. 未执行项与原因

| 项目 | 状态 | 原因/处理 |
|---|---|---|
| 远端 GitHub Actions 流水线 | 未执行 | 本地无远程仓库/Runner（BLK-012）；工作流已配置，后续首次推送运行并补记录 |
| Maven 全量漏洞/许可证扫描 | 未执行 | 依赖由 Spring Boot BOM 锁定并已构建/测试；正式 SCA 建议在 CI/安全阶段补充 |
| B02 及以后业务测试 | 未执行 | 未实现 B02+ 功能（按批次纪律） |
| 真实平台/真实模型/真实数据测试 | 未执行 | 无授权/密钥/数据；B01 不涉及，也未伪造 |
| 性能/负载/安全渗透 | 未执行 | B18 范围；B01 仅做基础设施冒烟 |

## 7. 结论

- B01 工程基础设施在本地已完成构建、测试、数据库集成、Compose 与 full Docker 部署验证；未发现未解决的构建/测试失败。
- 唯一未通过自动化远程验证的是 GitHub Actions 远端运行；属于环境/仓库配置阻塞（BLK-012），不是代码失败。
- B01 状态：**有条件通过（2026-12-18）**；审批记录见 `docs/batches/B01/B01_APPROVAL_RECORD.md`；B02 已批准，B03 未开始。
- B01 收尾后已移除仓库默认数据库密码并复验：`scripts/verify.ps1` 退出码 0，Maven 5 单元 + 1 集成测试、pytest 4 passed、Web lint/test/build 通过；Compose 配置已用本地 `.env` 读取校验。
- 详细证据与验收对照见 `docs/batches/B01/B01_ACCEPTANCE_REPORT.md`。

---

## 附录：B00 历史记录（保留）

- 时间：2026-12-18（B00 阶段）
- 文档验证：必选文档/治理文件 27/27；ADR 15 份；本地 Markdown 链接 61 条、0 断链；批次 B00—B19 覆盖 20/20；PRD 产品 AI-001—AI-013 覆盖 13/13；B00 边界未创建应用目录；文档 40 个、约 3254 行。
- 初次环境实测：Docker 守护进程不可用（BLK-001）、PostgreSQL 17/pgvector 未就绪（BLK-002）、主机 Redis 3.0.504 未复用（BLK-003）；Java/Maven/Node/Python/Git 可用。
- B00 阶段未执行功能测试（尚无代码）；该记录作为历史保留。
- B00 后续审批：2026-12-18 有条件通过，批准进入 B01，详见 `docs/b00/16_B00审批记录.md`。
