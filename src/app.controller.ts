import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';
import { EncryptDataDto, EncryptDataResponseDto } from './dto/encrypt-data.dto';
import { DecryptDataDto, DecryptDataResponseDto } from './dto/decrypt-data.dto';

@ApiTags('Encryption')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({ status: 200, description: 'Returns a greeting message' })
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('/get-encrypt-data')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiOperation({
    summary: 'Encrypt data',
    description: `Encrypts payload data using hybrid encryption (RSA + AES):
    1. Validates request payload
    2. Generates random AES key (256-bit)
    3. Encrypts payload with AES key (data2)
    4. Encrypts AES key with RSA private key (data1)
    5. Returns encrypted data1 and data2`,
  })
  @ApiResponse({
    status: 200,
    description: 'Data encrypted successfully',
    type: EncryptDataResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid request payload' })
  getEncryptData(@Body() dto: EncryptDataDto): EncryptDataResponseDto {
    return this.appService.encryptData(dto);
  }

  @Post('/get-decrypt-data')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiOperation({
    summary: 'Decrypt data',
    description: `Decrypts encrypted data using hybrid decryption (RSA + AES):
    1. Validates request payload
    2. Decrypts data1 with RSA public key to get AES key
    3. Decrypts data2 with AES key to get original payload
    4. Returns decrypted payload`,
  })
  @ApiResponse({
    status: 200,
    description: 'Data decrypted successfully',
    type: DecryptDataResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid request payload' })
  getDecryptData(@Body() dto: DecryptDataDto): DecryptDataResponseDto {
    return this.appService.decryptData(dto);
  }
}
