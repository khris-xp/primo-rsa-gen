import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class DecryptDataDto {
  @ApiProperty({
    description: 'The encrypted AES key (base64)',
    example: 'kXp2s8v/A?D(G+KbPeShVmYq3t6w9z$C',
  })
  @IsString()
  @IsNotEmpty()
  data1: string;

  @ApiProperty({
    description: 'The encrypted payload (base64)',
    example: 'U2FsdGVkX1+n6xzKPzKWzQ==',
  })
  @IsString()
  @IsNotEmpty()
  data2: string;
}

export class DecryptedPayload {
  @ApiProperty({
    description: 'The decrypted payload',
    example: 'Hello World',
  })
  payload: string;
}

export class DecryptDataResponseDto {
  @ApiProperty({
    description: 'Indicates if the operation was successful',
    example: true,
  })
  successful: boolean;

  @ApiProperty({
    description: 'Error code if operation failed, empty string otherwise',
    example: '',
  })
  error_code: string;

  @ApiProperty({
    description: 'Decrypted payload or null if operation failed',
    type: DecryptedPayload,
    nullable: true,
  })
  data: DecryptedPayload | null;
}
