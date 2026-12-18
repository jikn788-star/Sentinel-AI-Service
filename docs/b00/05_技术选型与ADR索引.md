# Sentinel AI Service — 技术选型与 ADR 索引

- 文档编号：SENT-B00-05
- 版本：V1.0
- 日期：2026-12-18
- 阶段：B00

## 1. 说明

- 本索引汇总 B00 阶段的技术选型决策。具体依据、后果与替代方案见 `docs/adr/` 下各 ADR。
- 状态为「已接受（B00 默认，随 B00 确认生效）」的决策，属于用户授权的非阻塞性技术默认决策；不涉及生产数据、真实平台授权、资金、预算、数据出境或不可逆架构变更。
- 精确依赖版本在 B01 经兼容性验证后锁定，并更新相应 ADR 的“版本锁定”记录；B00 阶段不声称已锁定或已验证。

## 2. ADR 清单

| ADR | 决策主题 | 主要内容 | 状态 |
|---|---|---|---|
| [ADR-001](../adr/ADR-001-架构风格与运行单元.md) | 架构风格与运行单元 | 模块化单体业务后端 + 独立 AI Runtime；Connector/Worker 按需引入 | 已接受（默认，随 B00 确认） |
| [ADR-002](../adr/ADR-002-前端技术栈.md) | 前端技术栈 | React 19 + TypeScript + Vite + Ant Design + Tailwind + Zustand/TanStack Query 等 | 已接受（默认） |
| [ADR-003](../adr/ADR-003-业务后端技术栈.md) | 业务后端技术栈 | Java 21 + Spring Boot 3.x + Spring Modulith + Security + JPA/jOOQ + Flyway + Maven | 已接受（默认） |
| [ADR-004](../adr/ADR-004-AI运行时技术栈.md) | AI Runtime 技术栈 | Python 3.12 + FastAPI + Pydantic；LangGraph 只用于复杂有状态流程 | 已接受（默认） |
| [ADR-005](../adr/ADR-005-数据存储与检索.md) | 数据存储与检索 | PostgreSQL 17 + pgvector + PostgreSQL 全文检索 + Redis；对象存储按需 | 已接受（默认） |
| [ADR-006](../adr/ADR-006-多租户与隔离策略.md) | 多租户与隔离 | 从第一天引入 tenant_id/store_id；应用层强制过滤 + PostgreSQL RLS | 已接受（默认） |
| [ADR-007](../adr/ADR-007-认证与授权.md) | 认证与授权 | 本地开发账号 + OIDC 适配器；JWT/刷新令牌；RBAC + 数据范围 | 已接受（默认） |
| [ADR-008](../adr/ADR-008-API契约与集成.md) | API 契约与集成 | OpenAPI 3 契约优先；统一错误结构与幂等键；内部服务鉴权 | 已接受（默认） |
| [ADR-009](../adr/ADR-009-模型网关与供应商适配.md) | 模型网关 | 统一模型网关；Mock Provider + OpenAI 兼容适配器；成本计量 | 已接受（默认） |
| [ADR-010](../adr/ADR-010-平台连接器SPI与Mock.md) | 平台连接器 | Connector SPI；Mock Connector；真实平台仅授权后启用；不使用非授权接口 | 已接受（默认） |
| [ADR-011](../adr/ADR-011-异步消息与任务机制.md) | 异步消息与任务 | 初期 Outbox + 任务表 + Worker；RabbitMQ 按需求后引入 | 已接受（默认） |
| [ADR-012](../adr/ADR-012-独立开发部署环境.md) | 开发与部署环境 | Docker Compose 独立环境；PG 17+pgvector、Redis；不触碰既有环境 | 已接受（默认） |
| [ADR-013](../adr/ADR-013-测试与评估策略.md) | 测试与评估 | 单元/集成/契约/E2E/AI评估/回归/安全/性能；模拟与真实分开报告 | 已接受（默认） |
| [ADR-014](../adr/ADR-014-数据安全与隐私控制.md) | 数据安全 | 分类分级、最小权限、加密、脱敏、审计、留存与删除、供应商条款 | 已接受（默认） |
| [ADR-015](../adr/ADR-015-Git与文档治理.md) | Git 与文档治理 | 独立 Git 仓库；ADR/CHANGELOG/DECISIONS；按批次提交与验收 | 已接受（默认） |

## 3. 默认决策（摘要）

| 决策项 | 默认值 |
|---|---|
| 首发平台 | 未定；优先已有授权且可收发消息的渠道；无授权时使用 Mock Connector |
| 首发范围 | B01—B08 最小闭环，不提前实现后续批次复杂功能 |
| 多租户 | 第一天引入 `tenant_id`/`store_id` + 数据范围校验 + RLS |
| 认证 | 本地开发账号 + OIDC 适配器；不依赖 CRM 运行 |
| 模型供应商 | 未定；1 家主用 + 1 家备用（境内优先）；先用 Mock/OpenAI 兼容适配器 |
| 数据出境 | 仅境内（待人工确认与法务审核） |
| 部署 | 初期 Docker Compose；私有化/云环境后续确认 |
| 自动回复起点 | 先 L1/L2；L3 白名单需 B08 评估与人工确认 |
| 工具权限 | 只读商品/订单/物流；退款、改价、赔偿等写操作人工执行 |
| 指标目标 | 建议值待真实基线校准；模拟指标与真实指标分开 |

> 22 项完整决策清单见 B00 配套工作簿（如已提供）；本仓库的正式决策台账见 [DECISIONS.md](../../DECISIONS.md)。

## 4. 待验证事项（B01 起）

1. Spring Boot 3.x 具体小版本与 Java 21、Spring Modulith、Spring Security、Flyway 的兼容性。
2. React 19 与 Ant Design、Tailwind、Tiptap、ECharts 的兼容性；Vite 版本与 Node 22 的兼容性。
3. Python 3.12 与 FastAPI、Pydantic、pgvector 客户端、测试框架的版本兼容性。
4. PostgreSQL 17 + pgvector 镜像标签/扩展版本；Redis 镜像版本（主机现有 Redis 3.0.504 不作为默认依赖）。
5. 所有依赖许可证与已知漏洞；CI 中记录锁定清单。

## 5. 变更规则

- 非阻塞技术变更：提交新 ADR 或在原 ADR 记录“Superseded”，更新 DECISIONS.md。
- 涉及不可逆架构变更、生产数据、真实平台授权、资金、预算、数据出境：必须人工确认后才能执行。
- 批次内实现不得擅自替换已确认的基线技术栈；需要替换时先走 ADR 与确认。
