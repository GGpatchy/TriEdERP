import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsDateString, IsOptional, IsUUID } from 'class-validator';

export class CreateLectureDto {
  @ApiProperty({ example: 'Division A' })
  @IsString()
  @IsNotEmpty()
  division: string;

  @ApiProperty({ example: '2023-10-27' })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({ example: '2023-10-27T09:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  startTime: string;

  @ApiProperty({ example: '2023-10-27T10:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  endTime: string;

  @ApiProperty({ example: 'Introduction to NestJS' })
  @IsString()
  @IsOptional()
  topic?: string;

  @ApiProperty({ example: 'uuid-of-subject' })
  @IsUUID()
  @IsNotEmpty()
  subjectId: string;
}

export class UpdateLectureDto {
  @ApiPropertyOptional({ example: 'Division B' })
  @IsString()
  @IsOptional()
  division?: string;

  @ApiPropertyOptional({ example: '2023-10-28' })
  @IsDateString()
  @IsOptional()
  date?: string;

  @ApiPropertyOptional({ example: '2023-10-28T09:00:00Z' })
  @IsDateString()
  @IsOptional()
  startTime?: string;

  @ApiPropertyOptional({ example: '2023-10-28T10:00:00Z' })
  @IsDateString()
  @IsOptional()
  endTime?: string;

  @ApiPropertyOptional({ example: 'Advanced NestJS' })
  @IsString()
  @IsOptional()
  topic?: string;
}
