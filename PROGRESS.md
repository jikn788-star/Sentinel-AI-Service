# PROGRESS — 当前进度

- 更新：2026-12-18
- 当前批次：B02（B02-A — B02-H）；B01 基线已完成
- 当前状态：**B01 有条件通过（2026-12-18）；B02 已批准，准备执行**
- 仓库状态：独立 Git 仓库 `D:\Sentinel-AI-Service`（main）；B00 基线 `380a2ab` + 标签 `v0.0.0-b00`；B01 基线提交 + 标签 `v0.0.1-b01`；远端仓库 `https://github.com/jikn788-star/Sentinel-AI-Service.git`
- 当前运行环境：Compose PostgreSQL 17 + pgvector、Redis 7.4.12 保留运行；业务/AI/Web 应用容器验证后已停止

## 1. 批次进度

| 批次 | 状态 | 说明 |
|---|---|---|
| B00 | 有条件通过（2026-12-18） | 14 项交付物、验收与审批记录齐全；标签 `v0.0.0-b00` |
| B01 | 有条件通过（2026-12-18） | 已提交并打标签 `v0.0.1-b01`；Monorepo、三服务骨架、契约、Compose、CI、测试、依赖锁定、full Docker 验证 |
| B02 | 已批准，准备执行 | B02-A—H：认证、租户、组织、成员、权限、商家/店铺/授权、管理后台、安全与 SCA |
| B03—B19 | 未开始 | 不继承旧研发状态；不提前实现 |

## 2. B01 完成情况

| 任务 | 状态 | 证据 |
|---|---|---|
| B01-T01 工程目录/治理配置 | 完成 | 仓库结构、`.gitignore`、`.editorconfig`、`.gitattributes` |
| B01-T02 Web 骨架 | 完成 | `apps/web`；lint/test/build/E2E 通过 |
| B01-T03 Java 业务后端骨架 | 完成 | `services/business-api`；`mvnw verify` 通过 |
| B01-T04 AI Runtime 骨架 | 完成 | `services/ai-runtime`；pytest 4 passed |
| B01-T05 公共契约 | 完成 | `packages/contracts/openapi/*.yaml`；验证 2 份通过 |
| B01-T06 Compose 独立环境 | 完成 | PG 17.12 + vector 1.0.0 + Redis 7.4.12 healthy；full profile 通过 |
| B01-T07 CI | 配置完成 | `.github/workflows/ci.yml`；本地等价流水线通过；远端未运行（BLK-012） |
| B01-T08 Flyway/pgvector | 完成 | Testcontainers + Compose 实库均通过 |
| B01-T09 测试与质量基线 | 完成 | JUnit/Modulith/ArchUnit/Vitest/Playwright/pytest |
| B01-T10 版本锁定 | 完成 | 见 `docs/batches/B01/B01_DEPENDENCY_LOCK.md` |
| B01-T11 部署/测试/验收文档 | 完成（待人工验收） | `docs/batches/B01/*`、`TEST_REPORT.md` |

## 3. 环境现状

- Docker Desktop 已启动；`docker info` 正常（此前 BLK-001 已解除）。
- Compose PostgreSQL 17.12 + pgvector 1.0.0：容器 `sentinel-b01-postgres` healthy，端口 `127.0.0.1:55432`。
- Compose Redis 7.4.12：容器 `sentinel-b01-redis` healthy，端口 `127.0.0.1:56379`（独立实例，未复用主机 Redis 3.0.504）。
- 应用容器 `sentinel-b01-web`、`sentinel-b01-business-api`、`sentinel-b01-ai-runtime` 已停止（验证完成）；PostgreSQL/Redis 保留。
- 主机上原有的其他 `sentinel-*` 容器未做任何操作。
- Java 21.0.12.1、Maven 3.9.11、Node 22.23.1、pnpm 12.29.0（Corepack）、Python 3.12.13。

## 4. 当前限制

- B02 业务模块尚未实现：认证、租户、组织、用户、权限、店铺、审计将在 B02 中完成。
- 无真实平台授权、模型密钥/预算、真实业务数据；B01 未使用也无需这些输入。
- GitHub Actions 尚未远端运行（BLK-012）；Maven 全量 SCA 待 CI/安全阶段补证。
- B01 基线已提交并打标签 `v0.0.1-b01`；B02 变更将在此基线上进行。

## 5. 下一步

1. 按 B02-A — B02-H 顺序执行 B02：领域模型/ERD/契约 → 租户/RLS → 认证/会话 → 组织/成员 → 权限/数据范围 → 商家/店铺/授权 → 管理后台/审计 → 综合测试/安全/SCA/Docker/验收。
2. B02 中新增 Merchant 领域前，先完成与 DDD/ADR 的影响分析与 ADR 修订，不覆盖历史设计。
3. B02 验收前必须完成 Maven 全量 SCA（TD-002）；Python TestClient/httpx 警告按 TD-001 评估；远端 GitHub Actions 结果如实记录。
4. B01 审批与收尾记录见 `docs/batches/B01/B01_APPROVAL_RECORD.md`；B00 `v0.0.0-b00` 标签保持不动。
