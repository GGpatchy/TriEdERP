import { Module } from '@nestjs/common';
import { StudentAdmissionsService } from './student.admissions';
import { StudentAdmissionsEventHandler } from './student.admissions.eventhandler';
import { StudentSecurityGuard } from './guards/security.guard';
import { StudentRolesGuard } from './guards/roles.guard';

@Module({
  providers: [
    StudentAdmissionsService,
    StudentAdmissionsEventHandler,
    StudentSecurityGuard,
    StudentRolesGuard,
  ],
  exports: [
    StudentAdmissionsService,
    StudentSecurityGuard,
    StudentRolesGuard,
  ],
})
export class StudentsModule {}
