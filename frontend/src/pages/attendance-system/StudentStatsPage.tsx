import React, { useEffect, useState } from 'react';
import {
  App,
  Card,
  Col,
  Row,
  Statistic,
  Typography,
  Progress,
} from 'antd';
import {
  DashboardOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import DashboardLayout from '../../layouts/DashboardLayout';
import AttendanceSystemService from '../../services/attendance-system.service';

const { Title, Text } = Typography;

const StudentStatsPage: React.FC = () => {
  const { message } = App.useApp();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const response = await AttendanceSystemService.getMyStats();
      setStats(response.data);
    } catch (error) {
      message.error('Failed to load attendance statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <DashboardLayout>
        <div style={{ padding: '48px', textAlign: 'center' }}>
          <Progress type="circle" percent={0} status="active" />
          <div style={{ marginTop: 16 }}>Loading stats...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div style={{ padding: '24px' }}>
        <Title level={2}>
          <DashboardOutlined style={{ marginRight: 12 }} />
          My Attendance Stats
        </Title>
        <Text type="secondary">Review your attendance record and academic performance.</Text>

        <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
          <Col xs={24} md={8}>
            <Card style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <Progress 
                    type="dashboard" 
                    percent={stats.percentage} 
                    strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }}
                    width={200}
                />
                <div style={{ marginTop: 12 }}>
                  <Text strong style={{ fontSize: 20 }}>Overall Attendance</Text>
                </div>
              </div>
            </Card>
          </Col>
          <Col xs={24} md={16}>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Card>
                  <Statistic
                    title="Total Lectures"
                    value={stats.total}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col span={12}>
                <Card>
                  <Statistic
                    title="Present"
                    value={stats.present}
                    prefix={<CheckCircleOutlined />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col span={12}>
                <Card>
                  <Statistic
                    title="Absent"
                    value={stats.absent}
                    prefix={<CloseCircleOutlined />}
                    valueStyle={{ color: '#f5222d' }}
                  />
                </Card>
              </Col>
              <Col span={12}>
                <Card>
                  <Statistic
                    title="Late / Excused"
                    value={stats.late + stats.excused}
                    prefix={<ClockCircleOutlined />}
                    valueStyle={{ color: '#faad14' }}
                  />
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>
      </div>
    </DashboardLayout>
  );
};

export default StudentStatsPage;
