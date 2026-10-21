import apiClient from './apiClient';

export interface Lecture {
  id: string;
  division: string;
  date: string;
  startTime: string;
  endTime: string;
  topic?: string;
  subjectId: string;
  subject?: {
    name: string;
  };
}

export interface StudentAttendance {
  id: string;
  studentId: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  remarks?: string;
  student: {
    users: {
      firstName: string;
      lastName: string;
    };
  };
}

export interface TeacherAttendance {
  id: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: string;
  teacher?: {
    users: {
      firstName: string;
      lastName: string;
    };
  };
}

const AttendanceSystemService = {
  // Lectures
  getLectures: () => apiClient.get<Lecture[]>('/attendance-system/lecture/my-lectures'),
  getLectureById: (id: string) => apiClient.get<Lecture>(`/attendance-system/lecture/${id}`),
  createLecture: (data: any) => apiClient.post('/attendance-system/lecture', data),
  
  // Student Attendance
  markAttendance: (data: { lectureId: string; records: any[] }) => 
    apiClient.post('/attendance-system/attendance/mark', data),
  getLectureAttendance: (lectureId: string) => 
    apiClient.get<StudentAttendance[]>(`/attendance-system/attendance/lecture/${lectureId}`),
  getMyStats: () => apiClient.get('/attendance-system/attendance/my-stats'),

  // Teacher Attendance
  teacherCheckIn: () => apiClient.post('/attendance-system/attendance/teacher/check-in'),
  teacherCheckOut: () => apiClient.post('/attendance-system/attendance/teacher/check-out'),
  getAllTeacherAttendance: () => apiClient.get<TeacherAttendance[]>('/attendance-system/attendance/teacher/all'),
};

export default AttendanceSystemService;
