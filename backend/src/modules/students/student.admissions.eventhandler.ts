import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class StudentAdmissionsEventHandler {
  constructor() {}

  @OnEvent('student.admitted')
  async handleStudentAdmittedEvent(payload: any) {
    console.log('Student admitted event received:', payload);
    // Side effects: Send email, create user account, etc.
  }
}
