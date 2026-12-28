import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsIn,
  IsOptional,
  Matches,
} from 'class-validator';
import { jobKinds, type JobKind } from './queue-jobs.service.js';

export class SeedJobsDto {
  @IsOptional()
  @Matches(/^dpl_[a-zA-Z0-9]+$/)
  deploymentId?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(jobKinds.length)
  @ArrayUnique()
  @IsIn([...jobKinds], { each: true })
  kinds?: JobKind[];
}
