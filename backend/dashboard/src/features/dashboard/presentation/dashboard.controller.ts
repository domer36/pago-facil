import {
  BadRequestException,
  Controller,
  Get,
  InternalServerErrorException,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../../authentication/auth.guard.js';
import { CurrentUser } from '../../authentication/current-user.decorator.js';
import type { AuthUser } from '../../authentication/auth-user.js';
import type { DashboardMetrics } from '../domain/dashboard.js';
import {
  DashboardDateValidationError,
  DashboardService,
} from '../application/dashboard.service.js';

@Controller('dashboard')
@UseGuards(AuthGuard)
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get('metrics')
  async metrics(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @CurrentUser() user?: AuthUser,
  ): Promise<DashboardMetrics> {
    try {
      if (!user) {
        throw new InternalServerErrorException(
          'No fue posible identificar al usuario de la sesión.',
        );
      }
      return await this.service.findMetrics(
        from,
        to,
        user.id,
        user.role === 'administrador',
      );
    } catch (error) {
      if (error instanceof DashboardDateValidationError) {
        throw new BadRequestException(error.message);
      }
      throw new InternalServerErrorException(
        'No fue posible consultar las métricas del dashboard.',
      );
    }
  }
}
