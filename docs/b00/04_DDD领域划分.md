# Sentinel AI Service — DDD 领域划分

- 文档编号：SENT-B00-04
- 版本：V1.0
- 日期：2026-12-18
- 阶段：B00
- 状态：待确认

## 1. 建模原则

1. **业务边界优先**：按业务能力划分限界上下文，不按技术分层切碎领域。
2. **数据所有权单一**：每个上下文只写自己的数据，跨上下文通过公开接口或领域事件协作。
3. **一致性与事务边界**：聚合内部保持强一致；跨聚合/跨上下文采用最终一致与幂等。
4. **租户与店铺优先过滤**：所有业务数据带租户标识；店铺相关数据带店铺标识；默认拒绝跨租户/跨店铺访问。
5. **AI 与核心业务解耦**：AI 运行服务不直接访问核心业务数据库；核心业务通过受控 API 向 AI 提供必要上下文；高风险业务操作不经模型自主执行。
6. **模拟与真实隔离**：AI-013 实验室的模拟数据、评估结果与真实业务数据使用独立上下文与数据空间，明确标记来源。
7. **契约与防腐层**：外部平台通过 Connector 防腐层接入；外部系统通过 Integration 上下文适配。

## 2. 限界上下文清单

| 编号 | 限界上下文 | 主要批次 | 核心职责 | 主要数据所有权 |
|---|---|---|---|---|
| BC-01 | Identity & Access（身份与访问） | B02 | 认证、凭据、会话、角色、权限、授权策略 | 用户、角色、权限、会话、授权记录 |
| BC-02 | Tenant & Organization（租户与组织） | B02 | 租户生命周期、组织架构、成员关系、邀请 | 租户、组织单元、成员、邀请 |
| BC-03 | Store（店铺） | B02 | 店铺档案、平台类型、授权状态、店铺级访问 | 店铺、平台账号引用、授权状态 |
| BC-04 | Channel & Connector（渠道与连接） | B07 | 平台连接、消息收发、凭证管理引用、限流与重试 | 渠道配置、消息映射、连接状态、失败记录 |
| BC-05 | Conversation（会话） | B06/B07 | 会话、消息、参与者、状态、上下文 | 会话、消息、会话事件 |
| BC-06 | Knowledge（知识库） | B04 | 知识空间、文档、解析、切片、向量/全文索引、审核发布与版本 | 知识空间、文档、版本、切片、Embedding、发布记录 |
| BC-07 | AI Gateway（AI 网关） | B03 | 模型接入、路由降级、Prompt 版本、调用计量、成本、配额 | 供应商配置引用、模型注册、Prompt、调用记录、成本记录 |
| BC-08 | AI Service（AI 服务/自动接待） | B08 | 意图与风险判定、RAG 生成、自动化策略、工具调用、输出护栏、接管与熔断 | 自动化策略、回复建议、接待会话、工具调用记录、护栏结果 |
| BC-09 | Routing & Collaboration（路由与协同） | B09 | 队列、分配、坐席状态与技能、SLA、转交、协同备注 | 队列、路由规则、分配、坐席状态、SLA 事件 |
| BC-10 | Quality（质检） | B10 | 规则库、批量质检、评分、复核申诉、整改、趋势 | 质检规则集、质检结果、复核/申诉、整改任务 |
| BC-11 | Training（培训） | B11 | 课程、题库、陪练、考试、能力画像 | 课程、题目、训练会话、考试成绩 |
| BC-12 | AfterSales（售后） | B12 | 售后意图、政策匹配、订单状态引用、处理建议、人工审批 | 售后案件、政策匹配结果、审批任务 |
| BC-13 | Conversion（销售转化） | B13 | 购买意图、商品匹配、推荐、活动规则查询、异议处理建议 | 购买意图、推荐记录、活动匹配引用 |
| BC-14 | Workforce & Scheduling（人力与排班） | B14 | 业务量预测、人力需求、班次建议、技能约束、成本 | 预测、人力需求、排班建议 |
| BC-15 | Analytics & Cost（经营与成本） | B15 | 收入/成本/利润、指标快照、数据来源追溯、亏损预警 | 成本台账、收入/财务记录引用、指标快照 |
| BC-16 | Reporting & Customer Portal（报告与客户门户） | B16 | 报告定义、客户报告、门户访问 | 报告定义、报告快照、门户访问授权 |
| BC-17 | Billing & SaaS（计费与 SaaS） | B17 | 套餐、订阅、功能授权、用量计量、账单、租户生命周期 | 套餐、订阅、授权、用量、账单、租户开通记录 |
| BC-18 | Integration（系统集成） | B02/B07 | CRM/SSO/外部系统的接口适配与映射 | 集成端点、协议映射、同步状态 |
| BC-19 | Simulation & Evaluation Lab（AI-013 模拟与评估实验室） | B05 | 模拟店铺/商品/订单/物流/买家、会话回放、模型/Prompt/RAG/成本/压力/接管评估、报告与回归 | 模拟场景、模拟数据、评估运行、评估报告、数据集版本 |
| BC-20 | Audit & Compliance（审计与合规） | B02 起，B18 完善 | 审计事件、安全事件、数据访问记录、合规检查证据 | 审计事件、安全事件、合规证据 |

## 3. 上下文映射

```mermaid
flowchart TB
    IAM[BC-01 Identity & Access]
    TEN[BC-02 Tenant & Organization]
    STORE[BC-03 Store]
    CHAN[BC-04 Channel & Connector]
    CONV[BC-05 Conversation]
    KB[BC-06 Knowledge]
    GW[BC-07 AI Gateway]
    AIS[BC-08 AI Service]
    ROUTE[BC-09 Routing & Collaboration]
    QA[BC-10 Quality]
    TR[BC-11 Training]
    AS[BC-12 AfterSales]
    CV[BC-13 Conversion]
    WF[BC-14 Workforce]
    BI[BC-15 Analytics & Cost]
    PORTAL[BC-16 Reporting & Portal]
    SAAS[BC-17 Billing & SaaS]
    INTEG[BC-18 Integration]
    LAB[BC-19 Simulation & Evaluation Lab]
    AUD[BC-20 Audit & Compliance]

    TEN --> IAM
    TEN --> STORE
    STORE --> CHAN
    CHAN --> CONV
    KB --> AIS
    GW --> AIS
    AIS --> CONV
    AIS --> ROUTE
    CONV --> ROUTE
    ROUTE --> QA
    ROUTE --> AIS
    AIS --> QA
    KB --> TR
    LAB --> TR
    AS --> AIS
    CV --> AIS
    ROUTE --> BI
    WF --> BI
    GW --> BI
    BI --> PORTAL
    TEN --> SAAS
    SAAS --> PORTAL
    CONV --> LAB
    KB --> LAB
    GW --> LAB
    AIS --> LAB
    IAM --> AUD
    CONV --> AUD
    STORE --> AUD
    SAAS --> AUD
```

关系说明：

- **BC-01/BC-02/BC-03** 为大多数上下文提供认证、租户与店铺上下文（上游）。
- **BC-06 Knowledge 与 BC-07 AI Gateway** 为 BC-08 与 BC-19 提供知识检索与模型能力（上游，客户-供应商关系）。
- **BC-04 Channel** 是外部平台的防腐层；外部消息标准化后进入 BC-05。
- **BC-08 AI Service** 产生建议/自动回复/接管请求；**BC-09 Routing** 负责人工分配与协同。
- **BC-19 Lab** 可调用 AI Gateway/Knowledge/AI Service 的测试接口；不得写入真实业务表；结果不得回流真实 KPI。
- **BC-15 Analytics** 通过事件/只读接口获取成本、会话、AI 调用和财务数据；不直接改写其他上下文数据。
- **BC-17 Billing** 依赖租户、用量与权限；支付/退款等资金操作不由 AI 执行，并须人工确认。
- **BC-20 Audit** 接收各上下文的审计事件；追加写入，不修改业务事实。

## 4. 聚合与关键实体

| 上下文 | 主要聚合根 | 关键实体/值对象 | 关键约束 |
|---|---|---|---|
| BC-01 | User、Role | Permission、Session、Credential | 密码/密钥不可明文；会话可撤销；权限最小化 |
| BC-02 | Tenant、OrganizationUnit | Membership、Invitation、TenantStatus | 租户内组织隔离；成员必须属于租户 |
| BC-03 | Store | PlatformRef、StoreAuthorization、StoreAccess | 店铺归属租户；授权状态可撤销/过期 |
| BC-04 | ChannelConnection | ConnectorConfig、MessageMapping、RetryRecord | 未授权/停用渠道禁止真实发送；幂等与限流 |
| BC-05 | Conversation | Message、Participant、ConversationStatus | 消息追加式；平台消息幂等；上下文顺序 |
| BC-06 | KnowledgeSpace、KnowledgeDocument | KnowledgeVersion、Chunk、Embedding、PublishRecord | 知识归属租户/店铺；发布版本可追溯；检索强制过滤 |
| BC-07 | ModelProviderConfig、PromptTemplate | ModelRegistry、ModelCall、CostRecord、Quota | 密钥加密；调用可计量；Prompt 版本化；成本可分摊 |
| BC-08 | AutomationPolicy、ReceptionSession | Suggestion、IntentAssessment、RiskAssessment、ToolInvocation、GuardrailResult、HandoffRequest | L3 仅白名单；高风险转人工；工具只读/最小权限；输出可审计 |
| BC-09 | Queue、RoutingRule、AgentState | Assignment、SlaTimer、Transfer、Note | 只能分配给可用坐席；SLA 可追踪；转交保留上下文 |
| BC-10 | QaRuleSet、QaEvaluation | QaRule、ReviewAppeal、RemediationTask | 规则版本化；复核可纠正；质检数据可追溯 |
| BC-11 | Course、Exam | Lesson、Question、TrainingSession、TraineeProfile | 培训内容可版本化；AI 模拟买家标识 |
| BC-12 | AfterSalesCase | PolicyMatch、OrderStatusRef、ProcessingSuggestion、ApprovalTask | 不自动执行退款/赔偿；资金操作人工审批 |
| BC-13 | ConversionIntent | ProductMatch、Recommendation、PromotionRef | 价格/库存需实时来源；不虚构商品信息 |
| BC-14 | Forecast、SchedulePlan | StaffingRequirement、ShiftAssignment、SkillConstraint | 预测有数据来源与版本；排班建议需人工确认 |
| BC-15 | CostLedger、ProfitSnapshot | CostItem、RevenueRef、MetricSnapshot | 金额精确；成本可追溯；调整采用冲正；收入口径财务确认 |
| BC-16 | ReportDefinition、ReportSnapshot | PortalAccessGrant、ExportTask | 仅租户/客户授权范围；报告可追溯来源与时间 |
| BC-17 | Plan、Subscription、UsageAccount | Entitlement、UsageRecord、Invoice、TenantProvisioning | 用量幂等；功能授权有效；租户退出可导出/删除 |
| BC-18 | IntegrationEndpoint | ProtocolMapping、SyncStatus | 外部系统适配隔离；凭据安全；失败可重试/对账 |
| BC-19 | SimulationScenario、EvaluationRun | SimulatedStore、SyntheticProduct、SyntheticOrder、SimulatedBuyer、ReplaySession、Experiment、EvaluationReport | 标记 SYNTHETIC；可复现；数据隔离；不得写入真实业务表 |
| BC-20 | AuditEvent | SecurityEvent、AccessRecord | 追加式；不可篡改；保留期限可配置 |

## 5. 领域事件（初期清单）

| 事件 | 来源上下文 | 关注方 |
|---|---|---|
| TenantCreated / TenantSuspended | BC-02 | BC-01、BC-03、BC-17、BC-20 |
| StoreCreated / StoreAuthorizationChanged | BC-03 | BC-04、BC-08、BC-20 |
| MessageReceived / MessageSent / MessageFailed | BC-04/BC-05 | BC-08、BC-09、BC-15、BC-20 |
| ConversationOpened / ConversationClosed | BC-05 | BC-08、BC-09、BC-10 |
| KnowledgePublished / KnowledgeRetired | BC-06 | BC-08、BC-19 |
| ModelCallRecorded / CostThresholdExceeded | BC-07 | BC-15、BC-08、BC-20 |
| SuggestionGenerated / AutomationHandoffRequested / AutomationBlocked | BC-08 | BC-05、BC-09、BC-15、BC-20 |
| QueueAssigned / SlaBreached | BC-09 | BC-15、BC-20 |
| QaEvaluationCompleted | BC-10 | BC-11、BC-15 |
| EvaluationRunCompleted | BC-19 | BC-08、BC-10、BC-11（内部评估/质量门禁） |
| UsageRecorded / InvoiceIssued | BC-17 | BC-15、BC-16、BC-20 |

事件必须在本地事务提交后发布（Outbox），消费方必须幂等；模拟事件需带 `data_origin=SYNTHETIC` 且不得触发真实业务动作或真实计费。

## 6. 模块与边界约束

1. 各上下文拥有独立领域模型、应用服务与数据表/schema；禁止跨模块直接写表。
2. 跨上下文同步调用通过公开 API/OpenAPI；异步通过领域事件或消息。
3. 业务模块通过 Spring Modulith 的允许依赖声明控制依赖；ArchUnit 在 B01/B02 加入边界测试。
4. AI Runtime 不直接访问 `core` 表；需要数据时通过受控内部 API/只读投影。
5. 所有写操作必须带幂等键或业务唯一键；重试不得导致重复消息/重复计费。
6. 所有外部平台/模型适配器放在各自防腐层；不得在领域模型中泄露平台 SDK 类型。
7. 敏感操作（退款、赔偿、改价、改单、资金转移、数据导出）必须由人工确认并审计。
8. 模拟/合成数据与真实数据分 schema/分标识；实验室不得写真实业务表或真实成本/KPI 表。

## 7. 与批次的关系

| 批次 | 主要上下文 | 交付重点 |
|---|---|---|
| B01 | 公共工程 | 模块骨架、契约、Compose、健康检查 |
| B02 | BC-01/02/03/18/20 | 认证、租户、组织、RBAC、店铺、审计、RLS |
| B03 | BC-07 | 模型网关、Mock/OpenAI 兼容、成本计量 |
| B04 | BC-06 | 知识库、检索、引用、版本 |
| B05 | BC-19 | AI-013 模拟与评估实验室 |
| B06 | BC-05 + BC-08 前端编排 | 辅助工作台 |
| B07 | BC-04 + BC-18 | Connector SPI、Mock Connector、平台接入 |
| B08 | BC-08 | 自动接待与护栏 |
| B09 | BC-09 | 人机协同调度 |
| B10 | BC-10 | 智能质检 |
| B11 | BC-11 | 培训 |
| B12 | BC-12 | 智能售后 |
| B13 | BC-13 | 销售转化 |
| B14 | BC-14 | 智能排班 |
| B15 | BC-15 | 经营成本与利润 |
| B16 | BC-16 | 客户门户 |
| B17 | BC-17 | 多租户 SaaS |
| B18 | 全部（安全/性能） | 安全、性能、规模化 |
| B19 | 全部（发布） | V1.0 正式交付 |

## 8. 未来演进

- 当模块规模/团队并行度达到阈值时，可将 BC-04、BC-06、BC-07、BC-19 等独立部署；
- 拆分前保持当前 API/事件契约不变，避免领域边界被基础设施切分破坏；
- 任何拆分/合并须经 ADR 与人工确认（不可逆架构变更）。
