import { CloudServerOutlined, ReloadOutlined, RobotOutlined } from '@ant-design/icons';
import { Button, Card, Space, Tag, Typography } from 'antd';
import type { UseQueryResult } from '@tanstack/react-query';
import type { ServiceHealth } from '../../lib/api';

type Props = {
  title: string;
  description: string;
  icon: 'server' | 'robot';
  query: UseQueryResult<ServiceHealth, Error>;
};

export function ServiceHealthCard({ title, description, icon, query }: Props) {
  const isUp = query.isSuccess && query.data?.status === 'UP';
  const tag = query.isPending ? (
    <Tag>检查中</Tag>
  ) : isUp ? (
    <Tag color="green">UP</Tag>
  ) : (
    <Tag color="red">未连接</Tag>
  );

  return (
    <Card
      className="h-full"
      title={
        <Space>
          {icon === 'server' ? <CloudServerOutlined /> : <RobotOutlined />}
          {title}
        </Space>
      }
      extra={tag}
    >
      <Typography.Paragraph type="secondary">{description}</Typography.Paragraph>
      {isUp ? (
        <Space orientation="vertical" size={4}>
          <Typography.Text>
            服务：<Typography.Text code>{query.data.service}</Typography.Text>
          </Typography.Text>
          <Typography.Text>版本：{query.data.version}</Typography.Text>
          <Typography.Text type="secondary">时间：{query.data.timestamp}</Typography.Text>
        </Space>
      ) : query.isError ? (
        <Typography.Text type="danger">连接失败：{query.error?.message}</Typography.Text>
      ) : (
        <Typography.Text type="secondary">正在获取服务状态…</Typography.Text>
      )}
      <div style={{ marginTop: 16 }}>
        <Button size="small" icon={<ReloadOutlined />} onClick={() => query.refetch()} loading={query.isFetching}>
          刷新
        </Button>
      </div>
    </Card>
  );
}
