import { Module } from '@nestjs/common';
import { AttendancePrismaModule } from './prisma/prisma.module';
import { LectureModule as SystemLectureModule } from './lecture/lecture.module';
import { AttendanceModule as SystemAttendanceModule } from './attendance/attendance.module';

@Module({
  imports: [
    AttendancePrismaModule,
    SystemLectureModule,
    SystemAttendanceModule,
  ],
})
export class AttendanceSystemModule {}
