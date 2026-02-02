import { Module } from '@nestjs/common';
import { AIController } from './ai.controller';
import { AIService } from './ai.service';
import { OpenAIService } from './openai.service';

@Module({
  controllers: [AIController],
  providers: [AIService, OpenAIService],
})
export class AIModule {}
