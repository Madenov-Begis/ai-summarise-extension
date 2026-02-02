import { IsIn, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCheckoutDto {
  @ApiProperty({ enum: ['personal', 'pro'], example: 'personal' })
  @IsString()
  @IsIn(['personal', 'pro'])
  plan: 'personal' | 'pro';
}
