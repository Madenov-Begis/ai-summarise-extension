import { IsString, MaxLength, IsOptional, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MAX_CONTENT_LENGTH } from '../../../shared';

export class SummarizeDto {
  @ApiProperty({ description: 'Page content to summarize' })
  @IsString()
  @MaxLength(MAX_CONTENT_LENGTH)
  content: string;
}

export class ExplainDto {
  @ApiProperty({ description: 'Page content to explain' })
  @IsString()
  @MaxLength(MAX_CONTENT_LENGTH)
  content: string;
}

export class ExtractDto {
  @ApiProperty({ description: 'Page content to extract key points from' })
  @IsString()
  @MaxLength(MAX_CONTENT_LENGTH)
  content: string;
}

export class TranslateDto {
  @ApiProperty({ description: 'Page content to translate' })
  @IsString()
  @MaxLength(MAX_CONTENT_LENGTH)
  content: string;

  @ApiProperty({ description: 'Target language code', example: 'es' })
  @IsString()
  @IsIn(['en', 'es', 'de', 'fr'])
  targetLanguage: string;
}
