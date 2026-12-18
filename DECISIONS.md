# DECISIONS — 决策台账

- 更新：2026-12-18
- 状态说明：用户已确认的约束 / B00 默认技术决策 / 待人工确认事项

## 1. 用户已确认的约束（2026-12-18）

| 编号 | 决策 | 状态 |
|---|---|---|
| D-001 | 本项目为 greenfield 全新独立项目，从 B00 从零开始，不继承旧代码、旧数据库、旧生产数据与旧研发状态 | 已确认 |
| D-002 | 技术基线：React + TypeScript + Vite + Ant Design；Java 21 + Spring Boot + DDD 模块化单体；Python + FastAPI；PostgreSQL 17 + pgvector；Redis；Docker Compose；OpenAPI；Flyway | 已确认 |
| D-003 | 采用 B00—B19 批次划分，当前仅执行 B00；B00 确认后进入 B01 | 已确认 |
| D-004 | 缺平台用 Mock Connector、缺模型用 Mock Provider、缺数据用合成数据；所有模拟与真实功能明确区分；不伪造授权/接入/测试/指标 | 已确认 |
| D-005 | 非阻塞技术决策按默认值执行并记录 ADR；生产数据、真实平台授权、资金操作、预算支出、数据出境、不可逆架构变更必须人工确认 | 已确认 |
| D-006 | 不修改现有 CRM 或其他业务系统；不依赖 CRM 运行；不读取/迁移旧系统生产数据 | 已确认 |
| D-007 | 每个批次必须完成实现、测试、文档、部署验证与验收报告；已完成状态需有证据 | 已确认 |

## 2. B00 默认技术决策（随 B00 确认生效）

| 决策 | 内容 | ADR | 状态 |
|---|---|---|---|
| D-101 | 模块化单体业务后端 + 独立 AI Runtime；Connector/Worker 按需 | ADR-001 | 已确认（B00 有条件通过，按默认执行） |
| D-102 | 前端技术栈：React 19 + TS + Vite + AntD + Tailwind + Zustand + TanStack Query 等 | ADR-002 | 已确认（B00 有条件通过，按默认执行） |
| D-103 | 后端起技术栈：Java 21 + Spring Boot 3.x + Modulith + Security + JPA/jOOQ + Flyway + Maven | ADR-003 | 已确认（B00 有条件通过，按默认执行） |
| D-104 | AI Runtime：Python 3.12 + FastAPI + Pydantic；LangGraph 限复杂有状态流程 | ADR-004 | 已确认（B00 有条件通过，按默认执行） |
| D-105 | 存储：PostgreSQL 17 + pgvector + PG 全文检索 + Redis；对象存储/搜索/分析库按需 | ADR-005 | 已确认（B00 有条件通过，按默认执行） |
| D-106 | 从第一天启用 tenant_id/store_id；应用层过滤 + RLS | ADR-006 | 已确认（B00 有条件通过，按默认执行） |
| D-107 | 认证：本地账号 + OIDC 适配器；RBAC + 数据范围；不依赖 CRM | ADR-007 | 已确认（B00 有条件通过，按默认执行） |
| D-108 | API 契约优先（OpenAPI 3）、统一错误/幂等/分页/请求 ID | ADR-008 | 已确认（B00 有条件通过，按默认执行） |
| D-109 | 模型网关：Mock Provider + OpenAI 兼容适配器；Prompt 版本与成本计量 | ADR-009 | 已确认（B00 有条件通过，按默认执行） |
| D-110 | 平台连接器：Connector SPI + Mock Connector；真实平台仅授权后启用 | ADR-010 | 已确认（B00 有条件通过，按默认执行） |
| D-111 | 异步：初期 Outbox + 任务表；RabbitMQ 按需并经 ADR 引入 | ADR-011 | 已确认（B00 有条件通过，按默认执行） |
| D-112 | 开发环境：Docker Compose 独立 PG17+pgvector、Redis；不触碰既有环境 | ADR-012 | 已确认（B00 有条件通过，按默认执行） |
| D-113 | 测试与评估：分层测试 + AI 回归 + 模拟/真实分开报告 | ADR-013 | 已确认（B00 有条件通过，按默认执行） |
| D-114 | 数据安全：分类分级、最小权限、加密、脱敏、审计、留存删除 | ADR-014 | 已确认（B00 有条件通过，按默认执行） |
| D-115 | Git/文档治理：独立仓库、ADR、CHANGELOG、决策台账、批次验收 | ADR-015 | 已确认（B00 有条件通过，按默认执行） |

## 3. 待人工确认事项（阻塞相关真实行为）

| 编号 | 必须确认 | 当前状态 | 影响 |
|---|---|---|---|
| H-01 | 真实平台授权、接口文档、资质与沙箱账号 | 待确认/待提供 | B07 真实接入、B08 生产自动回复 |
| H-02 | 真实模型供应商、API Key、预算、数据处理条款与是否出境 | 待确认/待提供 | B03 真实调用、B04 真实嵌入、B08 真实质量 |
| H-03 | 真实业务数据使用授权与脱敏方案 | 待确认/待提供 | B04/B05/B06/B10 真实数据 |
| H-04 | 生产环境/云区域/域名/数据驻留 | 待确认 | B01 预生产、B17/B18 |
| H-05 | 资金操作、真实支付/开票、预算支出 | 待确认 | B17 计费/收款；AI 永不自动执行 |
| H-06 | 数据出境 | 待确认（默认仅境内） | 模型/云/跨境 |
| H-07 | 不可逆架构变更（如微服务拆分、技术栈替换） | 待确认 | 架构与成本 |
| H-08 | 对外上线、商业承诺、合同/DPA 法务审核 | 待确认 | B17/B19、对外 SaaS |
| H-09 | 敏感事项审批人/流程 | 待确认 | 治理与门控 |

## 3.1 B00 审批结论（2026-12-18）

| 编号 | 决策 | 状态 |
|---|---|---|
| D-008 | B00 有条件通过，批准进入 B01；按 Greenfield 全新独立研发执行 | 已确认 |
| D-009 | 非阻塞性技术决策按批准规划与 ADR 默认值执行 | 已确认 |
| D-010 | 真实平台授权、预算支出、生产数据、数据出境、重大架构变更、对外上线与商业承诺继续保留待确认 | 已确认（继续挂起） |
| D-011 | B00 文档基线提交并创建 Git Tag `v0.0.0-b00`；保留 B00 验收原记录 | 已确认 |
| D-012 | B01 仅建立工程基础设施，不开发具体客服业务功能、不执行 B02+ | 已确认 |

审批记录：`docs/b00/16_B00审批记录.md`。

## 3.2 B01 技术与范围决策（2026-12-18）

| 编号 | 决策 | 状态 |
|---|---|---|
| D-013 | 业务后端采用 Spring Boot 3.5.16 + Spring Modulith 1.4.14 + ArchUnit 1.5.1；Maven Wrapper 固定 Maven 3.9.11 | 已执行并验证 |
| D-014 | 前端采用 React 19.3.1、TypeScript 5.9.3、Vite 8.4.4、Ant Design 6.7.4；Tailwind CSS 3.4.17 并关闭 preflight 以避免与 Ant Design 冲突 | 已执行并验证 |
| D-015 | 前端包管理采用 pnpm 12.29.0（Corepack，`packageManager` 字段）；根 `pnpm-lock.yaml` 锁定；CI 使用 `--frozen-lockfile` | 已执行并验证 |
| D-016 | AI Runtime 采用 FastAPI 0.168.3、Pydantic 2.14.4、Uvicorn 0.58.0；`requirements.lock` / `requirements-dev.lock` 精确锁定 | 已执行并验证 |
| D-017 | 本地默认 `dev` profile 依赖 Compose PostgreSQL；`nodb` profile 仅用于无数据库骨架冒烟，不用于替代数据库验收 | 已执行并验证 |
| D-018 | Compose 项目名 `sentinel-ai-service-dev`；独立网络与命名卷；默认仅启动 PostgreSQL/Redis，`full` profile 额外构建三应用容器；未复用主机 Redis 3.0.504 | 已执行并验证 |
| D-019 | B01 为验证启动 Docker Desktop；仅操作本项目容器/卷，未删除/修改既有容器、卷或数据库 | 已执行并记录 |
| D-020 | CI 默认采用 GitHub Actions（`.github/workflows/ci.yml`）；本地等价命令全部通过；远程仓库已提供（`https://github.com/jikn788-star/Sentinel-AI-Service.git`），远端流水线待首次推送运行并记录 | 配置完成；远端待验证 |
| D-021 | B01 自检通过，等待人工验收；B02 未开始；B01 变更暂不提交 Git（用户仅明确要求 B00 基线提交） | 已被 D-023/D-024 取代 |
| D-022 | TypeScript 7.0.2 与 typescript-eslint 8.76.0 不兼容，锁定 TypeScript 5.9.3；Ant Design 6 的弃用 API 已调整（`Space orientation`、`Alert title`） | 已执行并验证 |
| D-023 | **B01 有条件通过（2026-12-18），批准进入 B02**；远端 CI 保持 NOT RUN 直至实际运行；Maven 全量 SCA 纳入 B02 验收前必做（TD-002）；Python TestClient/httpx 警告登记技术债务（TD-001） | 已确认 |
| D-024 | B01 收尾：移除仓库可配置文件中默认数据库密码，Compose 通过环境变量强制提供 `.env`（忽略提交）；清理/扫描敏感信息；基线提交信息 `feat(b01): initialize engineering foundation`；创建 annotated tag `v0.0.1-b01`；保持 `v0.0.0-b00` 不动 | 已执行（提交/tag 证据见 `B01_APPROVAL_RECORD.md`） |
| D-025 | 远端仓库地址：`https://github.com/jikn788-star/Sentinel-AI-Service.git`；推送 `main` 与标签后以实际 GitHub Actions 结果更新 BLK-012/TEST_REPORT | 待推送后记录 |
| D-026 | Maven 全量第三方漏洞/许可证 SCA 纳入 B02-H 验收前必做；记录工具、版本、扫描时间、发现项及处置结果 | 必做（B02） |
| D-027 | Python TestClient/httpx 弃用警告按 `TECH_DEBT.md` TD-001 处理：先评估 `httpx2` 兼容方案，不盲目升级；B03 前形成结论 | 已登记（B02 期间评估） |
| D-028 | B02 按 B02-A—H 顺序执行；新增 Merchant 领域前先完成与 DDD/ADR 的影响分析并新建/修订 ADR，不覆盖 B00/B01 历史设计；B02 不提前实现 B03+ 范围 | 已确认 |

## 4. 决策规则

- 新决策写入本文件；架构决策另建/更新 ADR。
- 非阻塞技术变更按默认值与 ADR 执行；涉及 H-01—H-09 的事项先确认。
- 任何“已通过/已完成”必须有对应测试、验收或签署证据。
