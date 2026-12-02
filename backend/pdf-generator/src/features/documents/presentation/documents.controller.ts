import {
  BadRequestException,
  Body,
  Controller,
  Header,
  Post,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../../authentication/auth.guard.js';
import {
  QuoteDocumentService,
  QuoteDocumentValidationError,
} from '../application/quote-document.service.js';

@Controller('documents')
@UseGuards(AuthGuard)
export class DocumentsController {
  constructor(private readonly quoteDocumentService: QuoteDocumentService) {}

  @Post('quote')
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="cotizacion.pdf"')
  generateQuote(@Body() quote: unknown): StreamableFile {
    try {
      return new StreamableFile(this.quoteDocumentService.generate(quote));
    } catch (error) {
      if (error instanceof QuoteDocumentValidationError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }
}
