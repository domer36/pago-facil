import {
  BadRequestException,
  Body,
  Controller,
  NotFoundException,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../../authentication/auth.guard.js';
import { CurrentUser } from '../../authentication/current-user.decorator.js';
import type { AuthUser } from '../../authentication/auth-user.js';
import type { QuoteResponse } from '../domain/quote.js';
import type { SavedQuote } from '../domain/saved-quote.js';
import {
  QuoteService,
  QuoteValidationError,
} from '../application/quote.service.js';
import {
  ProspectNotFoundError,
  SaveQuoteService,
} from '../application/save-quote.service.js';

@Controller('quotes')
@UseGuards(AuthGuard)
export class QuoteController {
  constructor(
    private readonly quoteService: QuoteService,
    private readonly saveQuoteService: SaveQuoteService,
  ) {}

  @Post()
  create(@Body() request: unknown): QuoteResponse {
    try {
      return this.quoteService.calculate(request);
    } catch (error) {
      if (error instanceof QuoteValidationError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  @Post('saved')
  async save(
    @Body() request: unknown,
    @CurrentUser() user: AuthUser,
  ): Promise<SavedQuote> {
    try {
      return await this.saveQuoteService.save(
        request,
        user.id,
        user.role === 'administrador',
      );
    } catch (error) {
      if (error instanceof QuoteValidationError) {
        throw new BadRequestException(error.message);
      }
      if (error instanceof ProspectNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }
}
