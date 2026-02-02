import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AIService } from './ai.service';
import { SummarizeDto, ExplainDto, ExtractDto, TranslateDto } from './dto/ai.dto';

@ApiTags('ai')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('ai')
export class AIController {
  constructor(private aiService: AIService) {}

  @Post('summarize')
  @ApiOperation({ summary: 'Summarize page content' })
  @ApiResponse({ status: 200, description: 'Content summarized' })
  @ApiResponse({ status: 403, description: 'Limit reached or action not available' })
  async summarize(@Request() req: any, @Body() dto: SummarizeDto) {
    return this.aiService.processAction(req.user.id, 'summarize', dto.content);
  }

  @Post('explain')
  @ApiOperation({ summary: 'Explain content in simple terms' })
  @ApiResponse({ status: 200, description: 'Content explained' })
  async explain(@Request() req: any, @Body() dto: ExplainDto) {
    return this.aiService.processAction(req.user.id, 'explain', dto.content);
  }

  @Post('extract')
  @ApiOperation({ summary: 'Extract key points from content' })
  @ApiResponse({ status: 200, description: 'Key points extracted' })
  async extract(@Request() req: any, @Body() dto: ExtractDto) {
    return this.aiService.processAction(req.user.id, 'extract', dto.content);
  }

  @Post('translate')
  @ApiOperation({ summary: 'Translate content' })
  @ApiResponse({ status: 200, description: 'Content translated' })
  async translate(@Request() req: any, @Body() dto: TranslateDto) {
    return this.aiService.processAction(
      req.user.id,
      'translate',
      dto.content,
      dto.targetLanguage,
    );
  }
}
