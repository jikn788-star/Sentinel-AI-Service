# ADR-004：AI Runtime 技术栈与编排边界

- 状态：已接受（B00 默认决策）
- 日期：2026-12-18
- 关联：`docs/b00/03_技术总体架构.md`、ADR-009

## 背景

AI Runtime 需要快速迭代表模型适配、RAG、Prompt 实验、评估与回归，且不能影响 Java 业务后端的稳定性与事务边界。Python 生态在 AI 调用、评估和文档解析方面更成熟。

## 决策

采用 Python 3.12 + FastAPI + Pydantic：

- 服务框架 FastAPI；数据校验 Pydantic；异步 I/O。
- 模型接入：统一网关抽象，首选 LiteLLM 或薄自研适配层；同时提供 Mock Provider 与 OpenAI 兼容适配器（详见 ADR-009）。
- 工作流编排：以确定性代码链路为主；LangGraph 仅用于确有状态管理、多步骤、分支回退需求的复杂流程（如受控自动接待的复杂场景）。
- 知识检索：pgvector + PostgreSQL 全文检索；文档解析采用插件式，按格式逐步扩展。
- 评估：自建评估集与评估运行器；可选 Langfuse 做调用追踪（需通过隐私与数据条件评估）。
- 测试：pytest；对真实供应商使用本地模拟服务/契约测试，避免测试依赖外部网络。
- 依赖版本在 B01 验证后锁定。

## 后果

- 正向：AI 迭代灵活；评估与实验室功能落地快；与 Java 业务边界清晰。
- 代价：跨语言契约、部署和监控复杂度增加；需要统一错误、日志、追踪规范。
- 风险：避免过度使用 Agent 框架造成不可解释行为；因此限制 LangGraph 使用范围。

## 备选方案

- 全部 Java：AI 生态与实验效率较慢，不选。
- 全 Agent 自主框架：不选；高风险业务不允许模型自主决定，自动化策略与工具权限必须确定可审计。

## 验证

B01：服务启动、健康检查、单测；B03：Mock Provider 与 OpenAI 兼容适配器契约测试；B04：检索评估；B05：实验室与回归。

## B01 版本锁定记录（2026-12-18）

- Python 3.12.13；FastAPI 0.168.3；Starlette 1.10.0；Uvicorn 0.58.0；Pydantic 2.14.4；pydantic-settings 2.16.4。
- 测试/工具：pytest 9.2.0；httpx 0.29.0；openapi-spec-validator 0.9.0；PyYAML 6.0.5。
- 锁定文件：`services/ai-runtime/requirements.lock`、`requirements-dev.lock`（exact pins）。
- 验证：`pytest` 4 passed；本地 uvicorn 健康接口 200；full Docker 镜像构建与运行通过。TestClient 的 httpx 弃用警告为已知非阻塞提示。
