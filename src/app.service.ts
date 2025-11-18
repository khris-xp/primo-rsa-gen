import { Injectable } from '@nestjs/common';
import { CryptoService } from './services/crypto.service';
import { EncryptDataDto, EncryptDataResponseDto } from './dto/encrypt-data.dto';
import { DecryptDataDto, DecryptDataResponseDto } from './dto/decrypt-data.dto';

@Injectable()
export class AppService {
  constructor(private readonly cryptoService: CryptoService) {}

  getHello(): string {
    return 'Hello World!';
  }

  encryptData(dto: EncryptDataDto): EncryptDataResponseDto {
    try {
      const aesKey = this.cryptoService.generateAESKey();

      const data1 = this.cryptoService.encryptWithRSAPrivateKey(aesKey);
      const data2 = this.cryptoService.encryptWithAES(dto.payload, aesKey);

      return {
        successful: true,
        error_code: '',
        data: {
          data1,
          data2,
        },
      };
    } catch {
      return {
        successful: false,
        error_code: 'ENCRYPTION_FAILED',
        data: null,
      };
    }
  }

  decryptData(dto: DecryptDataDto): DecryptDataResponseDto {
    try {
      const aesKey = this.cryptoService.decryptWithRSAPublicKey(dto.data1);
      const payload = this.cryptoService.decryptWithAES(dto.data2, aesKey);

      return {
        successful: true,
        error_code: '',
        data: {
          payload,
        },
      };
    } catch {
      return {
        successful: false,
        error_code: 'DECRYPTION_FAILED',
        data: null,
      };
    }
  }
}
