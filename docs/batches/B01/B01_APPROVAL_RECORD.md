# B01 阶段审批与收尾记录

- 文档编号：SENT-B01-APPROVAL
- 日期：2026-12-18
- 审批人：项目负责人
- 审批结论：**B01 有条件通过，批准进入 B02**
- 项目模式：Greenfield 全新独立研发；根目录 `D:\Sentinel-AI-Service`
- 历史基线：`v0.0.0-b00`（提交 `380a2ab`）保持不动；本文件不覆盖 B00 验收/审批原始记录

## 一、B01 收尾要求（审批条件）

1. 检查工作区全部变更；确认不存在 API Key、密码、Token、生产数据及其他敏感信息。
2. 检查 Git 忽略规则及生成文件，不提交构建产物、虚拟环境、真实数据或本地 `.env`。
3. 完成 B01 基线提交；创建 Git Tag `v0.0.1-b01`。
4. 保留 `v0.0.0-b00` 标签，不修改历史基线。
5. 更新阶段审批记录及治理文件（ROADMAP/TASKS/PROGRESS/BLOCKERS/DECISIONS/CHANGELOG/TEST_REPORT/AGENTS）。
6. GitHub Actions 远端执行继续保留真实 `NOT RUN` 状态（BLK-012，无远程仓库/Runner）。
7. Maven 全量 SCA 纳入 B02 验收前必做事项。
8. Python TestClient/httpx 弃用警告登记为技术债务；先评估兼容升级方案，不盲目升级依赖。

## 二、B01 收尾执行结果

| 项目 | 结果 | 证据/说明 |
|---|---|---|
| 工作区检查 | 已检查 | `git status`、`git diff --stat`、忽略文件检查；B01 源码/配置/文档均在受控范围 |
| 敏感信息清理 | 已执行 | 仓库可配置文件中移除了本地默认数据库密码；Compose 通过 `${POSTGRES_PASSWORD:?...}` 要求显式设置；本地 `.env` 已通过 `.gitignore` 忽略，不进入提交；Testcontainers 密码改为运行时随机值 |
| 敏感信息扫描 | 已执行 | 扫描 Git 未忽略文件：未发现真实 API Key、JWT/Token、生产数据或个人信息；历史 B00 文档中的 `change-me` 为示例占位符，不是可用凭据；Maven Wrapper 中的 `MVNW_PASSWORD` 仅为 wrapper 逻辑变量 |
| Git 忽略规则 | 已检查 | `.gitignore` 覆盖 `.env`、`inputs/`、`node_modules/`、`target/`、`.venv/`、`dist/`、测试/构建日志等；无生成物进入 B01 提交 |
| 测试复核 | 执行 | 清理默认密码后重新执行契约/Maven verify/pytest/Web lint/test/build，结果见 `TEST_REPORT.md` |
| 依赖安全 | 已记录 | 前端 `pnpm audit`、Python `pip-audit` 通过；Maven 全量 SCA 列入 TD-002，B02 验收前必做 |
| 技术债务 | 已登记 | 见 `TECH_DEBT.md`（TD-001 httpx 警告、TD-002 Maven SCA、TD-003 Web chunk、TD-004 远端 CI、TD-005 pnpm Corepack） |
| 历史标签 | 保留 | `v0.0.0-b00` 指向 `380a2ab`，未修改 |
| B01 基线提交 | 已创建 | 提交信息 `feat(b01): initialize engineering foundation`（提交号见 `git show v0.0.1-b01`） |
| B01 标签 | 已创建 | annotated tag `v0.0.1-b01` |
| 远端 CI | **NOT RUN** | 无远程仓库/Runner（BLK-012）；保留 BLOCKERS/TEST_REPORT 状态 |

## 三、B01 最终状态

- B01 工程基础设施实现与本地自检完成，B01 有条件通过。
- B02 已批准，执行范围严格限于 B02-A 至 B02-H：身份认证、企业租户、组织架构、成员、角色权限、商家档案、店铺管理、店铺授权、操作审计、管理后台与安全测试。
- B02 不提前开发 AI 网关、知识库、工作台、真实平台接入、自动接待、协同调度、质检、SaaS 计费或 CRM 集成。
- 生产密钥、真实平台授权、真实数据、预算与数据出境仍保留待确认；不得写入代码/Git/文档。

## 四、遗留与后续

- 远端 GitHub Actions：保持 `NOT RUN`，远程仓库可用后补跑，不写成通过。
- Maven 全量 SCA：B02-H 必做，工具、扫描时间、发现项、处置结果写入 B02 验收报告。
- Python TestClient/httpx：按 Tech Debt TD-001 评估，不盲目升级。
- B01 源码与文档基线已提交并打标签；B02 变更将在此基线之上继续，不覆盖该标签。
