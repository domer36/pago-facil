import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../../authentication/auth.guard.js';
import { CurrentUser } from '../../authentication/current-user.decorator.js';
import type { AuthUser } from '../../authentication/auth-user.js';
import {
  ProspectEmailConflictError,
  ProspectNotFoundError,
  ProspectService,
} from '../application/prospect.service.js';
import { ProspectValidationError } from '../domain/prospect.js';
import type { Prospect } from '../domain/prospect.js';

@Controller('customers')
@UseGuards(AuthGuard)
export class ProspectController {
  constructor(private readonly prospectService: ProspectService) {}

  @Get()
  findActive(
    @CurrentUser() user: AuthUser,
    @Query('search') search?: string,
  ): Promise<Prospect[]> {
    return this.prospectService.findActive(
      search,
      user.id,
      user.role === 'administrador',
    );
  }

  @Get(':id')
  async findActiveById(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<Prospect> {
    try {
      return await this.prospectService.findActiveById(
        id,
        user.id,
        user.role === 'administrador',
      );
    } catch (error) {
      this.throwHttpError(error);
    }
  }

  @Post()
  async create(
    @Body() body: unknown,
    @CurrentUser() user: AuthUser,
  ): Promise<Prospect> {
    try {
      return await this.prospectService.create(body, user.id);
    } catch (error) {
      this.throwHttpError(error);
    }
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() body: unknown,
    @CurrentUser() user: AuthUser,
  ): Promise<Prospect> {
    try {
      return await this.prospectService.update(id, body, user.id);
    } catch (error) {
      this.throwHttpError(error);
    }
  }

  @Delete(':id')
  async deactivate(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<{ message: string }> {
    try {
      await this.prospectService.deactivate(id, user.id);
      return { message: 'El prospecto se dio de baja correctamente.' };
    } catch (error) {
      this.throwHttpError(error);
    }
  }

  private throwHttpError(error: unknown): never {
    if (error instanceof ProspectValidationError) {
      throw new BadRequestException(error.message);
    }
    if (error instanceof ProspectEmailConflictError) {
      throw new ConflictException(error.message);
    }
    if (error instanceof ProspectNotFoundError) {
      throw new NotFoundException(error.message);
    }
    throw error;
  }
}
