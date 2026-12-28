import {
  Controller,
  Body,
  Headers,
  Header,
  HttpCode,
  Post,
  Get,
  ConflictException,
  UnauthorizedException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfig } from '../../config/configuration.js';
import { Public } from '../../modules/auth/decorators/public.decorator.js';
import { secretMatches } from '../../modules/finance/finance.types.js';
import { QueueJobs } from './queue-jobs.service.js';
import { SeedJobsDto } from './queue-jobs.dto.js';

@Controller('jobs')
export class QueueJobsController {
  constructor(
    private readonly config: ConfigService<AppConfig, true>,
    private readonly jobs: QueueJobs,
  ) {}
  private authorize(authorization?: string) {
    const token = this.config.get('finance').jobToken;
    if (!token || !secretMatches(authorization, `Bearer ${token}`))
      throw new UnauthorizedException();
  }

  @Get('release')
  @Public()
  @Header('Cache-Control', 'no-store')
  release(@Headers('authorization') authorization?: string) {
    this.authorize(authorization);
    const { generation, commitSha } = this.config.get('jobs');
    if (!generation || !commitSha) throw new ServiceUnavailableException('Release is unavailable');
    return { deploymentId: generation.deploymentId, commitSha };
  }

  @Post('seed')
  @Public()
  @HttpCode(200)
  async seed(@Body() input: SeedJobsDto, @Headers('authorization') authorization?: string) {
    this.authorize(authorization);
    if (!this.jobs.enabled) throw new ServiceUnavailableException('Queue job mode is disabled');
    if (
      input?.deploymentId &&
      input.deploymentId !== this.config.get('jobs').generation?.deploymentId
    )
      throw new ConflictException('Release changed; retry on the current API version');
    await this.jobs.seed(input?.kinds);
    return { scheduled: true };
  }
}
