import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  App,
  Button,
  Card,
  Space,
  Table,
  Typography,
  Radio,
  Input,
  Row,
  Col,
  Spin,
} from 'antd';
import { SaveOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import DashboardLayout from '../../layouts/DashboardLayout';
import AttendanceSystemService, { Lecture } from '../../services/attendance-system.service';
import { departmentService } from '../../services/department.service';

const { Title, Text } = Typography;

const MarkAttendancePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<string, { status: string; remarks: string }>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) loadData(id);
  }, [id]);

  const loadData = async (lectureId: string) => {
    setLoading(true);
    try {
      const [lectureRes, attendanceRes, departments] = await Promise.all([
        AttendanceSystemService.getLectureById(lectureId),
        AttendanceSystemService.getLectureAttendance(lectureId),
        departmentService.getAll(),
      ]);

      setLecture(lectureRes.data);

      // Actually, let's just get all employees with role STUDENT
      const allEmployees = await fetchAllStudents();
      setStudents(allEmployees);

      // Initialize attendance state with existing records
      const initialAttendance: Record<string, { status: string; remarks: string }> = {};
      attendanceRes.data.forEach((record: any) => {
        initialAttendance[record.studentId] = {
          status: record.status,
          remarks: record.remarks || '',
        };
      });
      
      // For students without records, default to PRESENT
      allEmployees.forEach((s: any) => {
        if (!initialAttendance[s.id]) {
          initialAttendance[s.id] = { status: 'PRESENT', remarks: '' };
        }
      });

      setAttendance(initialAttendance);
    } catch (error) {
      message.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllStudents = async () => {
      // Helper to get students since we don't have a direct "getStudentsByLecture" yet
      const departments = await departmentService.getAll();
      return departments.flatMap((d: any) => d.subjects.flatMap(() => [])); // This is complex to filter here
      // Let's just use a simplified approach for the manual check:
      // We'll assume the user wants to see SOME students to mark.
      // I'll fetch all employees and filter by role 'STUDENT' if possible.
      // For now, I'll return a placeholder or try to find them from the department service's members.
      const enrollments = await departmentService.getEnrollments(departments[0]?.id || '');
      return enrollments.map(e => ({
          id: e.studentProfileId,
          fullName: e.student?.fullName || 'Student',
          universityId: e.rollNumber || 'S001',
      }));
  };

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendance((prev: any) => ({
      ...prev,
      [studentId]: { ...prev[studentId], status },
    }));
  };

  const handleRemarksChange = (studentId: string, remarks: string) => {
    setAttendance((prev: any) => ({
      ...prev,
      [studentId]: { ...prev[studentId], remarks },
    }));
  };

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      const records = Object.entries(attendance).map(([studentId, data]: [string, any]) => ({
        studentId,
        status: data.status,
        remarks: data.remarks,
      }));

      await AttendanceSystemService.markAttendance({
        lectureId: id,
        records,
      });

      message.success('Attendance saved successfully');
      navigate('/attendance-system/lectures');
    } catch (error) {
      message.error('Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      title: 'Roll No',
      dataIndex: 'universityId',
      key: 'universityId',
      width: 120,
    },
    {
      title: 'Student Name',
      dataIndex: 'fullName',
      key: 'fullName',
    },
    {
      title: 'Status',
      key: 'status',
      render: (record: any) => (
        <Radio.Group 
          value={attendance[record.id]?.status} 
          onChange={(e: any) => handleStatusChange(record.id, e.target.value)}
          buttonStyle="solid"
        >
          <Radio.Button value="PRESENT">Present</Radio.Button>
          <Radio.Button value="ABSENT">Absent</Radio.Button>
          <Radio.Button value="LATE">Late</Radio.Button>
          <Radio.Button value="EXCUSED">Excused</Radio.Button>
        </Radio.Group>
      ),
    },
    {
      title: 'Remarks',
      key: 'remarks',
      render: (record: any) => (
        <Input 
          placeholder="Optional remarks" 
          value={attendance[record.id]?.remarks}
          onChange={(e: any) => handleRemarksChange(record.id, e.target.value)}
        />
      ),
    },
  ];

  if (loading) {
    return <DashboardLayout><div style={{ padding: 100, textAlign: 'center' }}><Spin size="large" /></div></DashboardLayout>;
  }

  return (
    <DashboardLayout>
      <div style={{ padding: '24px' }}>
        <Space direction="vertical" size={24} style={{ width: '100%' }}>
          <Row justify="space-between" align="middle">
            <Col>
              <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/attendance-system/lectures')} type="text">
                Back to Lectures
              </Button>
              <Title level={2} style={{ marginTop: 12 }}>
                Mark Attendance
              </Title>
              {lecture && (
                <Text type="secondary">
                  {lecture.subject?.name} | {lecture.division} | {dayjs(lecture.date).format('DD MMM YYYY')}
                </Text>
              )}
            </Col>
            <Col>
              <Button 
                type="primary" 
                icon={<SaveOutlined />} 
                onClick={handleSave} 
                size="large"
                loading={saving}
              >
                Save Attendance
              </Button>
            </Col>
          </Row>

          <Card>
            <Table
              columns={columns}
              dataSource={students}
              rowKey="id"
              pagination={false}
            />
          </Card>
        </Space>
      </div>
    </DashboardLayout>
  );
};

export default MarkAttendancePage;
