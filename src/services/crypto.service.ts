import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class CryptoService {
  private readonly logger = new Logger(CryptoService.name);
  private readonly rsaKeyPair: { publicKey: string; privateKey: string };

  constructor() {
    this.rsaKeyPair = this.generateRSAKeyPair();
  }

  private generateRSAKeyPair(): { publicKey: string; privateKey: string } {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 1024,
      publicKeyEncoding: {
        type: 'spki',
        format: 'pem',
      },
      privateKeyEncoding: {
        type: 'pkcs8',
        format: 'pem',
      },
    });
    return { publicKey, privateKey };
  }

  generateAESKey(): string {
    const aesKey = crypto.randomBytes(32);
    return aesKey.toString('base64');
  }

  encryptWithAES(data: string, aesKey: string): string {
    try {
      const key = Buffer.from(aesKey, 'base64');
      const iv = crypto.randomBytes(16);

      const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
      let encrypted = cipher.update(data, 'utf8', 'base64');
      encrypted += cipher.final('base64');

      const ivAndEncrypted = Buffer.concat([
        iv,
        Buffer.from(encrypted, 'base64'),
      ]);

      return ivAndEncrypted.toString('base64');
    } catch (error) {
      this.logger.error('AES encryption failed', error);
      throw new Error('Failed to encrypt data with AES');
    }
  }

  decryptWithAES(encryptedData: string, aesKey: string): string {
    try {
      const key = Buffer.from(aesKey, 'base64');
      const buffer = Buffer.from(encryptedData, 'base64');

      const iv = buffer.subarray(0, 16);
      const encrypted = buffer.subarray(16);

      const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
      let decrypted = decipher.update(
        encrypted.toString('base64'),
        'base64',
        'utf8',
      );
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      this.logger.error('AES decryption failed', error);
      throw new Error('Failed to decrypt data with AES');
    }
  }

  encryptWithRSAPrivateKey(data: string): string {
    try {
      const encrypted = crypto.privateEncrypt(
        {
          key: this.rsaKeyPair.privateKey,
          padding: crypto.constants.RSA_PKCS1_PADDING,
        },
        Buffer.from(data, 'utf8'),
      );

      return encrypted.toString('base64');
    } catch (error) {
      this.logger.error('RSA private key encryption failed', error);
      throw new Error('Failed to encrypt with RSA private key');
    }
  }

  decryptWithRSAPublicKey(encryptedData: string): string {
    try {
      const decrypted = crypto.publicDecrypt(
        {
          key: this.rsaKeyPair.publicKey,
          padding: crypto.constants.RSA_PKCS1_PADDING,
        },
        Buffer.from(encryptedData, 'base64'),
      );

      return decrypted.toString('utf8');
    } catch (error) {
      this.logger.error('RSA public key decryption failed', error);
      throw new Error('Failed to decrypt with RSA public key');
    }
  }
}
