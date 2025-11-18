import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CryptoService } from './services/crypto.service';
import { EncryptDataDto } from './dto/encrypt-data.dto';
import { DecryptDataDto } from './dto/decrypt-data.dto';

describe('AppController', () => {
  let appController: AppController;
  let cryptoService: CryptoService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService, CryptoService],
    }).compile();

    appController = app.get<AppController>(AppController);
    cryptoService = app.get<CryptoService>(CryptoService);
  });

  describe('Health Check', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });

  describe('POST /get-encrypt-data', () => {
    describe('Success Cases', () => {
      it('should successfully encrypt a simple string', () => {
        const dto: EncryptDataDto = { payload: 'Hello World' };
        const result = appController.getEncryptData(dto);

        expect(result.successful).toBe(true);
        expect(result.error_code).toBe('');
        expect(result.data).not.toBeNull();
        expect(result.data?.data1).toBeDefined();
        expect(result.data?.data2).toBeDefined();
        expect(typeof result.data?.data1).toBe('string');
        expect(typeof result.data?.data2).toBe('string');
      });

      it('should successfully encrypt empty string', () => {
        const dto: EncryptDataDto = { payload: '' };
        const result = appController.getEncryptData(dto);

        expect(result.successful).toBe(true);
        expect(result.error_code).toBe('');
        expect(result.data).not.toBeNull();
        expect(result.data?.data1).toBeDefined();
        expect(result.data?.data2).toBeDefined();
      });

      it('should successfully encrypt a long string', () => {
        const dto: EncryptDataDto = { payload: 'A'.repeat(1000) };
        const result = appController.getEncryptData(dto);

        expect(result.successful).toBe(true);
        expect(result.error_code).toBe('');
        expect(result.data).not.toBeNull();
        expect(result.data?.data1).toBeDefined();
        expect(result.data?.data2).toBeDefined();
      });

      it('should successfully encrypt special characters', () => {
        const dto: EncryptDataDto = {
          payload: '!@#$%^&*()_+-=[]{}|;:\'",.<>?/~`',
        };
        const result = appController.getEncryptData(dto);

        expect(result.successful).toBe(true);
        expect(result.error_code).toBe('');
        expect(result.data).not.toBeNull();
      });

      it('should successfully encrypt Unicode characters', () => {
        const dto: EncryptDataDto = { payload: 'cafe Hello World!' };
        const result = appController.getEncryptData(dto);

        expect(result.successful).toBe(true);
        expect(result.error_code).toBe('');
        expect(result.data).not.toBeNull();
      });

      it('should successfully encrypt JSON string', () => {
        const dto: EncryptDataDto = {
          payload: JSON.stringify({ name: 'John', age: 30 }),
        };
        const result = appController.getEncryptData(dto);

        expect(result.successful).toBe(true);
        expect(result.error_code).toBe('');
        expect(result.data).not.toBeNull();
      });

      it('should produce different data1 for same payload (randomness test)', () => {
        const dto: EncryptDataDto = { payload: 'Test' };
        const result1 = appController.getEncryptData(dto);
        const result2 = appController.getEncryptData(dto);

        expect(result1.successful).toBe(true);
        expect(result2.successful).toBe(true);

        expect(result1.data?.data1).not.toBe(result2.data?.data1);
        expect(result1.data?.data2).not.toBe(result2.data?.data2);
      });

      it('should return base64 encoded strings', () => {
        const dto: EncryptDataDto = { payload: 'Test' };
        const result = appController.getEncryptData(dto);

        expect(result.successful).toBe(true);

        expect(() => Buffer.from(result.data!.data1, 'base64')).not.toThrow();
        expect(() => Buffer.from(result.data!.data2, 'base64')).not.toThrow();
      });
    });

    describe('Error Cases', () => {
      it('should handle crypto service failure gracefully', () => {
        jest.spyOn(cryptoService, 'generateAESKey').mockImplementation(() => {
          throw new Error('Crypto error');
        });

        const dto: EncryptDataDto = { payload: 'Test' };
        const result = appController.getEncryptData(dto);

        expect(result.successful).toBe(false);
        expect(result.error_code).toBe('ENCRYPTION_FAILED');
        expect(result.data).toBeNull();
      });

      it('should handle RSA encryption failure', () => {
        jest
          .spyOn(cryptoService, 'encryptWithRSAPrivateKey')
          .mockImplementation(() => {
            throw new Error('RSA encryption error');
          });

        const dto: EncryptDataDto = { payload: 'Test' };
        const result = appController.getEncryptData(dto);

        expect(result.successful).toBe(false);
        expect(result.error_code).toBe('ENCRYPTION_FAILED');
        expect(result.data).toBeNull();
      });

      it('should handle AES encryption failure', () => {
        jest.spyOn(cryptoService, 'encryptWithAES').mockImplementation(() => {
          throw new Error('AES encryption error');
        });

        const dto: EncryptDataDto = { payload: 'Test' };
        const result = appController.getEncryptData(dto);

        expect(result.successful).toBe(false);
        expect(result.error_code).toBe('ENCRYPTION_FAILED');
        expect(result.data).toBeNull();
      });
    });
  });

  describe('POST /get-decrypt-data', () => {
    describe('Success Cases', () => {
      it('should successfully decrypt encrypted data', () => {
        const originalPayload = 'Hello World';
        const encryptDto: EncryptDataDto = { payload: originalPayload };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1,
          data2: encryptResult.data!.data2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(true);
        expect(decryptResult.error_code).toBe('');
        expect(decryptResult.data).not.toBeNull();
        expect(decryptResult.data?.payload).toBe(originalPayload);
      });

      it('should successfully decrypt empty string', () => {
        const originalPayload = '';
        const encryptDto: EncryptDataDto = { payload: originalPayload };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1,
          data2: encryptResult.data!.data2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(true);
        expect(decryptResult.data?.payload).toBe(originalPayload);
      });

      it('should successfully decrypt long string', () => {
        const originalPayload = 'A'.repeat(1000);
        const encryptDto: EncryptDataDto = { payload: originalPayload };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1,
          data2: encryptResult.data!.data2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(true);
        expect(decryptResult.data?.payload).toBe(originalPayload);
      });

      it('should successfully decrypt special characters', () => {
        const originalPayload = '!@#$%^&*()_+-=[]{}|;:\'",.<>?/~`';
        const encryptDto: EncryptDataDto = { payload: originalPayload };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1,
          data2: encryptResult.data!.data2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(true);
        expect(decryptResult.data?.payload).toBe(originalPayload);
      });

      it('should successfully decrypt Unicode characters', () => {
        const originalPayload = '你好世界 🌍 café';
        const encryptDto: EncryptDataDto = { payload: originalPayload };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1,
          data2: encryptResult.data!.data2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(true);
        expect(decryptResult.data?.payload).toBe(originalPayload);
      });

      it('should successfully decrypt JSON string', () => {
        const originalPayload = JSON.stringify({ name: 'John', age: 30 });
        const encryptDto: EncryptDataDto = { payload: originalPayload };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1,
          data2: encryptResult.data!.data2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(true);
        expect(decryptResult.data?.payload).toBe(originalPayload);
        const parsed = JSON.parse(decryptResult.data!.payload) as {
          name: string;
          age: number;
        };
        expect(parsed.name).toBe('John');
        expect(parsed.age).toBe(30);
      });

      it('should maintain data integrity through encrypt-decrypt cycle', () => {
        const testCases = [
          'Simple text',
          'Line1\nLine2\nLine3',
          'Tab\tseparated\tvalues',
          '   Leading and trailing spaces   ',
          'Mixed 123 numbers and text!',
        ];

        testCases.forEach((originalPayload) => {
          const encryptDto: EncryptDataDto = { payload: originalPayload };
          const encryptResult = appController.getEncryptData(encryptDto);

          const decryptDto: DecryptDataDto = {
            data1: encryptResult.data!.data1,
            data2: encryptResult.data!.data2,
          };
          const decryptResult = appController.getDecryptData(decryptDto);

          expect(decryptResult.successful).toBe(true);
          expect(decryptResult.data?.payload).toBe(originalPayload);
        });
      });
    });

    describe('Error Cases', () => {
      it('should fail to decrypt with invalid data1 (corrupted RSA encrypted key)', () => {
        const encryptDto: EncryptDataDto = { payload: 'Test' };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: 'invalid_base64_string!!!',
          data2: encryptResult.data!.data2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(false);
        expect(decryptResult.error_code).toBe('DECRYPTION_FAILED');
        expect(decryptResult.data).toBeNull();
      });

      it('should fail to decrypt with invalid data2 (corrupted AES encrypted data)', () => {
        const encryptDto: EncryptDataDto = { payload: 'Test' };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1,
          data2: 'invalid_base64_string!!!',
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(false);
        expect(decryptResult.error_code).toBe('DECRYPTION_FAILED');
        expect(decryptResult.data).toBeNull();
      });

      it('should fail to decrypt with mismatched data1 and data2', () => {
        const encrypt1 = appController.getEncryptData({ payload: 'Test1' });
        const encrypt2 = appController.getEncryptData({ payload: 'Test2' });

        const decryptDto: DecryptDataDto = {
          data1: encrypt1.data!.data1,
          data2: encrypt2.data!.data2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(false);
        expect(decryptResult.error_code).toBe('DECRYPTION_FAILED');
        expect(decryptResult.data).toBeNull();
      });

      it('should fail with empty data1', () => {
        const encryptDto: EncryptDataDto = { payload: 'Test' };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: '',
          data2: encryptResult.data!.data2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(false);
        expect(decryptResult.error_code).toBe('DECRYPTION_FAILED');
        expect(decryptResult.data).toBeNull();
      });

      it('should fail with empty data2', () => {
        const encryptDto: EncryptDataDto = { payload: 'Test' };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1,
          data2: '',
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(false);
        expect(decryptResult.error_code).toBe('DECRYPTION_FAILED');
        expect(decryptResult.data).toBeNull();
      });

      it('should handle RSA decryption failure', () => {
        jest
          .spyOn(cryptoService, 'decryptWithRSAPublicKey')
          .mockImplementation(() => {
            throw new Error('RSA decryption error');
          });

        const decryptDto: DecryptDataDto = {
          data1: 'somedata1',
          data2: 'somedata2',
        };
        const result = appController.getDecryptData(decryptDto);

        expect(result.successful).toBe(false);
        expect(result.error_code).toBe('DECRYPTION_FAILED');
        expect(result.data).toBeNull();
      });

      it('should handle AES decryption failure', () => {
        const encryptDto: EncryptDataDto = { payload: 'Test' };
        const encryptResult = appController.getEncryptData(encryptDto);

        jest.spyOn(cryptoService, 'decryptWithAES').mockImplementation(() => {
          throw new Error('AES decryption error');
        });

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1,
          data2: encryptResult.data!.data2,
        };
        const result = appController.getDecryptData(decryptDto);

        expect(result.successful).toBe(false);
        expect(result.error_code).toBe('DECRYPTION_FAILED');
        expect(result.data).toBeNull();
      });

      it('should fail to decrypt with truncated data1', () => {
        const encryptDto: EncryptDataDto = { payload: 'Test' };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1.substring(0, 10),
          data2: encryptResult.data!.data2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(false);
        expect(decryptResult.error_code).toBe('DECRYPTION_FAILED');
        expect(decryptResult.data).toBeNull();
      });

      it('should fail to decrypt with truncated data2', () => {
        const encryptDto: EncryptDataDto = { payload: 'Test' };
        const encryptResult = appController.getEncryptData(encryptDto);

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1,
          data2: encryptResult.data!.data2.substring(0, 10),
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(false);
        expect(decryptResult.error_code).toBe('DECRYPTION_FAILED');
        expect(decryptResult.data).toBeNull();
      });

      it('should fail to decrypt with modified data1 (changed character)', () => {
        const encryptDto: EncryptDataDto = { payload: 'Test' };
        const encryptResult = appController.getEncryptData(encryptDto);

        const modifiedData1 = encryptResult
          .data!.data1.split('')
          .map((char, index) =>
            index === Math.floor(encryptResult.data!.data1.length / 2)
              ? 'Z'
              : char,
          )
          .join('');

        const decryptDto: DecryptDataDto = {
          data1: modifiedData1,
          data2: encryptResult.data!.data2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(false);
        expect(decryptResult.error_code).toBe('DECRYPTION_FAILED');
        expect(decryptResult.data).toBeNull();
      });

      it('should fail to decrypt with modified data2 (changed character)', () => {
        const encryptDto: EncryptDataDto = { payload: 'Test' };
        const encryptResult = appController.getEncryptData(encryptDto);

        const modifiedData2 = encryptResult
          .data!.data2.split('')
          .map((char, index) =>
            index === Math.floor(encryptResult.data!.data2.length / 2)
              ? 'Z'
              : char,
          )
          .join('');

        const decryptDto: DecryptDataDto = {
          data1: encryptResult.data!.data1,
          data2: modifiedData2,
        };
        const decryptResult = appController.getDecryptData(decryptDto);

        expect(decryptResult.successful).toBe(false);
        expect(decryptResult.error_code).toBe('DECRYPTION_FAILED');
        expect(decryptResult.data).toBeNull();
      });
    });

    describe('Integration Tests', () => {
      it('should handle multiple sequential encryptions and decryptions', () => {
        const payloads = ['First', 'Second', 'Third'];
        const encryptedData = payloads.map((payload) =>
          appController.getEncryptData({ payload }),
        );

        encryptedData.forEach((encrypted, index) => {
          const decrypted = appController.getDecryptData({
            data1: encrypted.data!.data1,
            data2: encrypted.data!.data2,
          });

          expect(decrypted.successful).toBe(true);
          expect(decrypted.data?.payload).toBe(payloads[index]);
        });
      });

      it('should handle concurrent-like operations', () => {
        const results = Array.from({ length: 10 }, (_, i) => {
          const payload = `Test ${i}`;
          const encrypted = appController.getEncryptData({ payload });
          const decrypted = appController.getDecryptData({
            data1: encrypted.data!.data1,
            data2: encrypted.data!.data2,
          });

          return { original: payload, decrypted: decrypted.data?.payload };
        });

        results.forEach(({ original, decrypted }) => {
          expect(decrypted).toBe(original);
        });
      });
    });
  });

  describe('Response Format Validation', () => {
    it('should return response with correct structure on success (encrypt)', () => {
      const result = appController.getEncryptData({ payload: 'Test' });

      expect(result).toHaveProperty('successful');
      expect(result).toHaveProperty('error_code');
      expect(result).toHaveProperty('data');
      expect(typeof result.successful).toBe('boolean');
      expect(typeof result.error_code).toBe('string');
    });

    it('should return response with correct structure on success (decrypt)', () => {
      const encrypted = appController.getEncryptData({ payload: 'Test' });
      const result = appController.getDecryptData({
        data1: encrypted.data!.data1,
        data2: encrypted.data!.data2,
      });

      expect(result).toHaveProperty('successful');
      expect(result).toHaveProperty('error_code');
      expect(result).toHaveProperty('data');
      expect(typeof result.successful).toBe('boolean');
      expect(typeof result.error_code).toBe('string');
    });

    it('should return response with correct structure on error (encrypt)', () => {
      jest.spyOn(cryptoService, 'generateAESKey').mockImplementation(() => {
        throw new Error('Test error');
      });

      const result = appController.getEncryptData({ payload: 'Test' });

      expect(result).toHaveProperty('successful');
      expect(result).toHaveProperty('error_code');
      expect(result).toHaveProperty('data');
      expect(result.successful).toBe(false);
      expect(result.error_code).toBe('ENCRYPTION_FAILED');
      expect(result.data).toBeNull();
    });

    it('should return response with correct structure on error (decrypt)', () => {
      const result = appController.getDecryptData({
        data1: 'invalid',
        data2: 'invalid',
      });

      expect(result).toHaveProperty('successful');
      expect(result).toHaveProperty('error_code');
      expect(result).toHaveProperty('data');
      expect(result.successful).toBe(false);
      expect(result.error_code).toBe('DECRYPTION_FAILED');
      expect(result.data).toBeNull();
    });
  });
});
