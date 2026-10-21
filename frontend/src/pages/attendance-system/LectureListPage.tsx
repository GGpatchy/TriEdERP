import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  App,
  Button,
  Card,
  Col,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  DatePicker,
  TimePicker,
} from 'antd';
import {
  PlusOutlined,
  CheckCircleOutlined,
  BookOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import DashboardLayout from '../../layouts/DashboardLayout';
import AttendanceSystemService, { Lecture } from '../../services/attendance-system.service';
import { departmentService, DepartmentSubject } from '../../services/department.service';

const { Title, Text } = Typography;

const LectureListPage: React.FC = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [subjects, setSubjects] = useState<DepartmentSubject[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [lecturesData, departments] = await Promise.all([
        AttendanceSystemService.getLectures(),
        departmentService.getAll(),
      ]);
      setLectures(lecturesData.data);
      
      // Flatten subjects from all departments
      const allSubjects = departments.flatMap((d: Department) => d.subjects || []);
      setSubjects(allSubjects);
    } catch (error) {
      message.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      
      const payload = {
        ...values,
        date: values.date.format('YYYY-MM-DD'),
        startTime: values.startTime.toISOString(),
        endTime: values.endTime.toISOString(),
      };

      await AttendanceSystemService.createLecture(payload);
      message.success('Lecture created successfully');
      setModalOpen(false);
      form.resetFields();
      loadData();
    } catch (error) {
      message.error('Failed to create lecture');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: 'Subject',
      key: 'subject',
      render: (record: Lecture) => (
        <Space direction="vertical" size={0}>
          <Text strong>{record.subject?.name || 'Unknown'}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>{record.division}</Text>
        </Space>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => dayjs(date).format('DD MMM YYYY'),
    },
    {
      title: 'Time',
      key: 'time',
      render: (record: Lecture) => (
        <Tag color="blue">
          {dayjs(record.startTime).format('hh:mm A')} - {dayjs(record.endTime).format('hh:mm A')}
        </Tag>
      ),
    },
    {
      title: 'Topic',
      dataIndex: 'topic',
      key: 'topic',
      render: (topic: string) => topic || '-',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: Lecture) => (
        <Button 
          type="primary" 
          icon={<CheckCircleOutlined />} 
          onClick={() => navigate(`/attendance-system/mark/${record.id}`)}
        >
          Mark Attendance
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div style={{ padding: '24px' }}>
        <Space direction="vertical" size={24} style={{ width: '100%' }}>
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={2}>
                <BookOutlined style={{ marginRight: 12 }} />
                Lecture Management
              </Title>
              <Text type="secondary">Manage your academic lectures and track attendance.</Text>
            </Col>
            <Col>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)} size="large">
                Schedule Lecture
              </Button>
            </Col>
          </Row>

          <Card>
            <Table
              columns={columns}
              dataSource={lectures}
              rowKey="id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </Space>

        <Modal
          title="Schedule New Lecture"
          open={modalOpen}
          onOk={handleSubmit}
          onCancel={() => setModalOpen(false)}
          confirmLoading={submitting}
          width={600}
        >
          <Form form={form} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="subjectId" label="Subject" rules={[{ required: true }]}>
                  <Select placeholder="Select subject">
                    {subjects.map((s: DepartmentSubject) => (
                      <Select.Option key={s.id} value={s.id}>{s.name} ({s.code})</Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="division" label="Division / Batch" rules={[{ required: true }]}>
                  <Input placeholder="e.g. Division A" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={24}>
                <Form.Item name="date" label="Date" rules={[{ required: true }]}>
                   <DatePicker style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="startTime" label="Start Time" rules={[{ required: true }]}>
                  <TimePicker format="HH:mm" style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="endTime" label="End Time" rules={[{ required: true }]}>
                  <TimePicker format="HH:mm" style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item name="topic" label="Lecture Topic">
              <Input placeholder="e.g. Introduction to Calculus" />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default LectureListPage;
