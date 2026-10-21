import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { AttendancePrismaService } from '../prisma/prisma.service';
import { MarkBulkAttendanceDto } from './dto/attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(private prisma: AttendancePrismaService) {}

  async markAttendance(userId: string, dto: MarkBulkAttendanceDto) {
    const lecture = await this.prisma.lecture.findUnique({
      where: { id: dto.lectureId },
    });

    if (!lecture) {
      throw new NotFoundException('Lecture not found');
    }

    const teacherProfile = await this.prisma.employee_profiles.findUnique({
      where: { user_id: userId },
    });

    if (!teacherProfile) {
      throw new ForbiddenException('User does not have a professional profile');
    }

    // Upsert attendance records for each student
    const operations = dto.records.map((record) =>
      this.prisma.studentAttendance.upsert({
        where: {
          lectureId_studentId: {
            lectureId: dto.lectureId,
            studentId: record.studentId,
          },
        },
        update: {
          status: record.status as any, // Cast to enum
          remarks: record.remarks,
          markedById: teacherProfile.id,
        },
        create: {
          lectureId: dto.lectureId,
          studentId: record.studentId,
          status: record.status as any,
          remarks: record.remarks,
          markedById: teacherProfile.id,
        },
      }),
    );

    return this.prisma.$transaction(operations);
  }

  async getLectureAttendance(lectureId: string) {
    return this.prisma.studentAttendance.findMany({
      where: { lectureId },
      include: {
        student: {
            include: {
                users: true
            }
        },
      },
    });
  }

  async getStudentStats(userId: string) {
    const studentProfile = await this.prisma.employee_profiles.findUnique({
      where: { user_id: userId },
    });

    if (!studentProfile) {
        throw new NotFoundException('Student profile not found');
    }

    const attendances = await this.prisma.studentAttendance.findMany({
      where: { studentId: studentProfile.id },
    });

    const total = attendances.length;
    const present = attendances.filter((a: any) => a.status === 'PRESENT').length;
    const late = attendances.filter((a: any) => a.status === 'LATE').length;
    const excused = attendances.filter((a: any) => a.status === 'EXCUSED').length;
    const absent = attendances.filter((a: any) => a.status === 'ABSENT').length;

    const percentage = total > 0 ? ((present + late * 0.5 + excused) / total) * 100 : 0;

    return {
      total,
      present,
      late,
      excused,
      absent,
      percentage: Math.round(percentage * 100) / 100,
    };
  }

  async teacherCheckIn(userId: string) {
    const teacherProfile = await this.prisma.employee_profiles.findUnique({
      where: { user_id: userId },
    });

    if (!teacherProfile) {
      throw new ForbiddenException('Teacher profile not found');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.prisma.teacherAttendance.upsert({
      where: {
        teacherId_date: {
          teacherId: teacherProfile.id,
          date: today,
        },
      },
      update: {
        checkIn: new Date(),
      },
      create: {
        teacherId: teacherProfile.id,
        date: today,
        checkIn: new Date(),
        status: 'PRESENT',
      },
    });
  }

  async teacherCheckOut(userId: string) {
    const teacherProfile = await this.prisma.employee_profiles.findUnique({
      where: { user_id: userId },
    });

    if (!teacherProfile) {
      throw new ForbiddenException('Teacher profile not found');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.prisma.teacherAttendance.update({
      where: {
        teacherId_date: {
          teacherId: teacherProfile.id,
          date: today,
        },
      },
      data: {
        checkOut: new Date(),
      },
    });
  }

  async getAllTeacherAttendance() {
    return this.prisma.teacherAttendance.findMany({
      include: {
        teacher: {
          include: {
            users: true,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
    });
  }
}
