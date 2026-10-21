import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { MarkBulkAttendanceDto } from './dto/attendance.dto';
import { AttendanceJwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { AttendanceRolesGuard } from '../shared/guards/roles.guard';
import { Roles } from '../shared/decorators/roles.decorator';
import { CurrentUser } from '../shared/decorators/current-user.decorator';

@ApiTags('attendance-system/attendance')
@Controller('attendance-system/attendance')
@UseGuards(AttendanceJwtAuthGuard, AttendanceRolesGuard)
@ApiBearerAuth()
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('mark')
  @Roles('TEACHER', 'ADMIN')
  @ApiOperation({ summary: 'Mark attendance for a lecture' })
  async mark(@CurrentUser('id') userId: string, @Body() dto: MarkBulkAttendanceDto) {
    return this.attendanceService.markAttendance(userId, dto);
  }

  @Get('lecture/:id')
  @Roles('TEACHER', 'ADMIN')
  @ApiOperation({ summary: 'Get attendance for a specific lecture' })
  async getLectureAttendance(@Param('id', ParseUUIDPipe) id: string) {
    return this.attendanceService.getLectureAttendance(id);
  }

  @Get('my-stats')
  @Roles('STUDENT')
  @ApiOperation({ summary: 'Get attendance stats for the logged-in student' })
  async getMyStats(@CurrentUser('id') userId: string) {
    return this.attendanceService.getStudentStats(userId);
  }

  @Post('teacher/check-in')
  @Roles('TEACHER')
  @ApiOperation({ summary: 'Teacher daily check-in' })
  async teacherCheckIn(@CurrentUser('id') userId: string) {
    return this.attendanceService.teacherCheckIn(userId);
  }

  @Post('teacher/check-out')
  @Roles('TEACHER')
  @ApiOperation({ summary: 'Teacher daily check-out' })
  async teacherCheckOut(@CurrentUser('id') userId: string) {
    return this.attendanceService.teacherCheckOut(userId);
  }

  @Get('teacher/all')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Get all teacher attendance (Admin only)' })
  async getAllTeacherAttendance() {
    return this.attendanceService.getAllTeacherAttendance();
  }
}
