import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LectureService } from './lecture.service';
import { CreateLectureDto, UpdateLectureDto } from './dto/lecture.dto';
import { AttendanceJwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { AttendanceRolesGuard } from '../shared/guards/roles.guard';
import { Roles } from '../shared/decorators/roles.decorator';
import { CurrentUser } from '../shared/decorators/current-user.decorator';

@ApiTags('attendance-system/lecture')
@Controller('attendance-system/lecture')
@UseGuards(AttendanceJwtAuthGuard, AttendanceRolesGuard)
@ApiBearerAuth()
export class LectureController {
  constructor(private readonly lectureService: LectureService) {}

  @Post()
  @Roles('TEACHER', 'ADMIN')
  @ApiOperation({ summary: 'Create a new lecture' })
  async create(@CurrentUser('id') userId: string, @Body() dto: CreateLectureDto) {
    return this.lectureService.createLecture(userId, dto);
  }

  @Get('my-lectures')
  @Roles('TEACHER')
  @ApiOperation({ summary: 'Get lectures for the logged-in teacher' })
  async getMyLectures(@CurrentUser('id') userId: string) {
    return this.lectureService.findTeacherLectures(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get lecture details' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.lectureService.findLectureById(id);
  }

  @Put(':id')
  @Roles('TEACHER', 'ADMIN')
  @ApiOperation({ summary: 'Update a lecture' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateLectureDto,
  ) {
    return this.lectureService.updateLecture(id, userId, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Delete a lecture (Admin only)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.lectureService.deleteLecture(id);
  }
}
