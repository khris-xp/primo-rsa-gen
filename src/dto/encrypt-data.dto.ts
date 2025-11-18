import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class EncryptDataDto {
  @ApiProperty({
    description: 'The payload data to be encrypted',
    example: 'Hello World',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(0)
  @MaxLength(2000)
  payload: string;
}

export class EncryptedData {
  @ApiProperty({
    description: 'The AES key encrypted with RSA private key (base64)',
    example: 'kXp2s8v/A?D(G+KbPeShVmYq3t6w9z$C',
  })
  data1: string;

  @ApiProperty({
    description: 'The payload encrypted with AES key (base64)',
    example: 'U2FsdGVkX1+n6xzKPzKWzQ==',
  })
  data2: string;
}

export class EncryptDataResponseDto {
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
    description: 'Encrypted data or null if operation failed',
    type: EncryptedData,
    nullable: true,
  })
  data: EncryptedData | null;
}
