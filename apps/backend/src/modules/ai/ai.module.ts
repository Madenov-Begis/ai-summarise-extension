import { Module } from '@nestjs/common';
import { AIController } from './ai.controller';
import { AIService } from './ai.service';
import { GeminiService } from './gemini.service';

@Module({
  controllers: [AIController],
  providers: [AIService, GeminiService],
})
export class AIModule {}
