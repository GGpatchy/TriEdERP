import React, { useEffect, useState } from 'react';
import {
  App,
  Button,
  Card,
  Col,
  Row,
  Space,
  Table,
  Tag,
  Typography,
  Divider,
} from 'antd';
import {
  LoginOutlined,
  LogoutOutlined,
  ClockCircleOutlined,
  HistoryOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import DashboardLayout from '../../layouts/DashboardLayout';
import AttendanceSystemService, { TeacherAttendance } from '../../services/attendance-system.service';
import { useAuthStore } from '../../store/authStore';

const { Title, Text } = Typography;

const TeacherAttendancePage: React.FC = () => {
  const { message } = App.useApp();
  const { user } = useAuthStore();
  const [logs, setLogs] = useState<TeacherAttendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const response = await AttendanceSystemService.getAllTeacherAttendance();
      setLogs(response.data);
    } catch (error) {
      message.error('Failed to load attendance logs');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      await AttendanceSystemService.teacherCheckIn();
      message.success('Checked in successfully');
      loadLogs();
    } catch (error) {
      message.error('Failed to check in');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    try {
      await AttendanceSystemService.teacherCheckOut();
      message.success('Checked out successfully');
      loadLogs();
    } catch (error) {
      message.error('Failed to check out');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      title: 'Teacher',
      key: 'teacher',
      render: (record: TeacherAttendance) => 
        record.teacher ? `${record.teacher.users.firstName} ${record.teacher.users.lastName}` : 'You',
      hidden: user?.role !== 'ADMIN',
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => dayjs(date).format('DD MMM YYYY'),
    },
    {
      title: 'Check In',
      dataIndex: 'checkIn',
      key: 'checkIn',
      render: (time: string) => time ? dayjs(time).format('hh:mm A') : '-',
    },
    {
      title: 'Check Out',
      dataIndex: 'checkOut',
      key: 'checkOut',
      render: (time: string) => time ? dayjs(time).format('hh:mm A') : '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'PRESENT' ? 'green' : 'red'}>{status}</Tag>
      ),
    },
  ].filter(c => !c.hidden);

  return (
    <DashboardLayout>
      <div style={{ padding: '24px' }}>
        <Title level={2}>
          <ClockCircleOutlined style={{ marginRight: 12 }} />
          Teacher Attendance
        </Title>
        <Text type="secondary">Track your daily check-in and check-out logs.</Text>

        <Row style={{ marginTop: 24, marginBottom: 24 }}>
          <Col span={24}>
            <Card style={{ background: '#f0f5ff' }}>
              <Space size="large">
                <Button 
                    type="primary" 
                    icon={<LoginOutlined />} 
                    size="large" 
                    onClick={handleCheckIn}
                    loading={actionLoading}
                >
                  Daily Check-In
                </Button>
                <Button 
                    icon={<LogoutOutlined />} 
                    size="large" 
                    onClick={handleCheckOut}
                    loading={actionLoading}
                >
                  Daily Check-Out
                </Button>
              </Space>
              <Divider type="vertical" style={{ height: 40, margin: '0 32px' }} />
              <Text type="secondary">
                Last Activity: {logs[0]?.checkIn ? dayjs(logs[0].checkIn).format('hh:mm A') : 'None'}
              </Text>
            </Card>
          </Col>
        </Row>

        <Card title={
          <Space>
            <HistoryOutlined />
            <span>Attendance Logs</span>
          </Space>
        }>
          <Table
            columns={columns}
            dataSource={logs}
            rowKey="id"
            loading={loading}
          />
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default TeacherAttendancePage;
