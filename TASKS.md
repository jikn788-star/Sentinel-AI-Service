# TASKS — 当前任务

- 更新：2026-12-18
- 当前批次：B02（B02-A — B02-H）
- 状态：B01 有条件通过（2026-12-18）；B02 已批准，准备执行
- 下一批次：B03（B02 完成并验收前不启动）

## B00（已完成，有历史记录）

- [x] B00-T01—T16 全部交付与人工确认
- [x] B00 文档基线提交 `380a2ab`，创建标签 `v0.0.0-b00`
- 记录：`docs/b00/16_B00审批记录.md`、`docs/b00/14_B00验收报告.md`（原始记录保留）

## B01（有条件通过，基线已封版）

- [x] B01-T01 工程目录与治理配置（`.gitignore`、`.editorconfig`、`.gitattributes`、`.dockerignore`）
- [x] B01-T02 React 19 + TypeScript + Vite + Ant Design 前端骨架（`apps/web`）
- [x] B01-T03 Java 21 + Spring Boot 3.5.16 业务后端骨架（`services/business-api`）
- [x] B01-T04 Python 3.12 + FastAPI AI Runtime 骨架（`services/ai-runtime`）
- [x] B01-T05 OpenAPI 3.1 公共契约（`packages/contracts`）
- [x] B01-T06 Docker Compose 独立环境（PG 17 + pgvector、Redis；full profile 应用容器）
- [x] B01-T07 GitHub Actions CI 配置（`.github/workflows/ci.yml`；本地等价命令通过；远端未执行）
- [x] B01-T08 Flyway 基线 + PostgreSQL 17/pgvector 验证（Testcontainers 与 Compose 实库）
- [x] B01-T09 测试与质量基线（JUnit 5、Spring Modulith、ArchUnit、Vitest、Playwright、pytest）
- [x] B01-T10 依赖兼容性验证与版本锁定（详见 `docs/batches/B01/B01_DEPENDENCY_LOCK.md`）
- [x] B01-T11 B01 测试/部署/验收文档（`docs/batches/B01/*`、`TEST_REPORT.md`）
- [x] B01-T12 人工验收 → 2026-12-18 **B01 有条件通过，批准进入 B02**；见 `docs/batches/B01/B01_APPROVAL_RECORD.md`
- [x] B01-T13 收尾：敏感信息清理/扫描、`.gitignore` 检查、基线提交、标签 `v0.0.1-b01`、保留 `v0.0.0-b00`
- 未执行项：远端 GitHub Actions 运行、Maven 全量 SCA（TD-002）；均已登记

## B02（已批准，按 B02-A — B02-H 执行）

- [ ] B02-A 领域模型、数据库 ERD、业务规则、OpenAPI 契约（含 Merchant 影响分析/ADR）
- [ ] B02-B 企业租户、Tenant Context、数据隔离、PostgreSQL RLS
- [ ] B02-C 身份认证、密码安全、Token 刷新、会话管理、登录安全
- [ ] B02-D 组织架构、部门、团队、岗位、企业成员
- [ ] B02-E 角色权限、RBAC、数据范围及授权校验
- [ ] B02-F 商家、店铺、店铺分组、人员及团队授权
- [ ] B02-G 管理后台、页面交互、权限控制及审计日志
- [ ] B02-H 综合测试、安全测试、Maven 全量 SCA、Docker 部署及阶段验收

> B02 任务必须按 A→H 顺序推进，每个子批次完成后测试/代码审查并记录实际状态；不进入 B03。
