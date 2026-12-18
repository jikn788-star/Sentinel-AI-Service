import { Alert, Col, Layout, Row, Space, Switch, Typography } from 'antd';
import { useServiceHealth } from '../features/health/useServiceHealth';
import { ServiceHealthCard } from '../features/health/ServiceHealthCard';
import { useUiStore } from '../stores/uiStore';

export default function SystemOverviewPage() {
  const { business, ai } = useServiceHealth();
  const autoRefresh = useUiStore((state) => state.autoRefresh);
  const setAutoRefresh = useUiStore((state) => state.setAutoRefresh);

  return (
    <Layout className="min-h-screen">
      <Layout.Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingInline: 24,
        }}
      >
        <Typography.Title level={4} style={{ color: '#ffffff', margin: 0 }}>
          Sentinel AI Service
        </Typography.Title>
        <Space style={{ color: '#ffffff' }}>
          <span>自动刷新</span>
          <Switch
            checked={autoRefresh}
            onChange={setAutoRefresh}
            aria-label="auto-refresh"
          />
        </Space>
      </Layout.Header>
      <Layout.Content style={{ padding: 24, maxWidth: 1200, width: '100%', margin: '0 auto' }}>
        <Space orientation="vertical" size={16} style={{ width: '100%' }}>
          <div>
            <Typography.Title level={2}>工程底座状态</Typography.Title>
            <Typography.Paragraph type="secondary">
              B01 仅提供工程基础设施与系统健康信息；客服业务功能从 B02 起按批次交付。
            </Typography.Paragraph>
          </div>
          <Alert
            type="info"
            showIcon
            title="当前信息来自本地服务健康接口；未接入真实平台、真实模型或客户数据。"
          />
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <ServiceHealthCard
                title="Business API"
                description="Java 21 + Spring Boot 业务后端"
                icon="server"
                query={business}
              />
            </Col>
            <Col xs={24} md={12}>
              <ServiceHealthCard
                title="AI Runtime"
                description="Python 3.12 + FastAPI AI 运行服务"
                icon="robot"
                query={ai}
              />
            </Col>
          </Row>
          <Typography.Text type="secondary">
            B01 baseline · Monorepo / Contracts / Compose / CI
          </Typography.Text>
        </Space>
      </Layout.Content>
    </Layout>
  );
}
