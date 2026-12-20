import {
  Body,
  Controller,
  Post,
  UseGuards,
} from '@nestjs/common';

import { AiService } from './ai.service';
import { SuggestPriorityDto } from './dto/suggest-priority.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(
    private readonly aiService: AiService,
  ) {}

  @Post('suggest-priority')
  async suggestPriority(
    @Body() dto: SuggestPriorityDto,
  ) {
    return await this.aiService.suggestPriority(dto);
  }
}
