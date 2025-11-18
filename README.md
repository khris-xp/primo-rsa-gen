# Primo RSA Generator API

A secure hybrid encryption/decryption API built with NestJS, implementing RSA and AES encryption algorithms for secure data transmission.

## Overview

This API provides hybrid encryption/decryption functionality using a combination of RSA (Rivest-Shamir-Adleman) and AES (Advanced Encryption Standard) algorithms. The hybrid approach leverages the strengths of both:

- **AES-256-CBC**: Fast symmetric encryption for payload data
- **RSA-1024**: Asymmetric encryption for securing the AES key

## Architecture

```
┌─────────────────┐
│   Controller    │  ← HTTP Layer (Validation, Routing)
└────────┬────────┘
         │
┌────────▼────────┐
│    Service      │  ← Business Logic Layer
└────────┬────────┘
         │
┌────────▼────────┐
│ Crypto Service  │  ← Encryption/Decryption Logic
└─────────────────┘
```

### Components

1. **AppController** (`src/app.controller.ts`)
   - Handles HTTP requests
   - Validates input using DTOs
   - Returns standardized responses

2. **AppService** (`src/app.service.ts`)
   - Implements business logic
   - Orchestrates encryption/decryption flow
   - Error handling and response formatting

3. **CryptoService** (`src/services/crypto.service.ts`)
   - RSA key pair generation
   - AES key generation
   - Encryption/decryption operations

4. **DTOs** (`src/dto/`)
   - Request/response validation
   - Swagger documentation

## Encryption Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    ENCRYPTION PROCESS                         │
└──────────────────────────────────────────────────────────────┘

Client Request
     │
     │ POST /get-encrypt-data
     │ { "payload": "Hello World" }
     ▼
┌─────────────────────┐
│  1. Validate Input  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────────────────┐
│  2. Generate Random AES Key     │
│     (256-bit / 32 bytes)        │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  3. Encrypt Payload with AES    │
│     • Algorithm: AES-256-CBC    │
│     • Input: "Hello World"      │
│     • Key: Random AES key       │
│     • IV: Random 16 bytes       │
│     • Output: data2 (base64)    │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  4. Encrypt AES Key with RSA    │
│     • Algorithm: RSA-1024       │
│     • Key Type: Private Key     │
│     • Input: AES key            │
│     • Output: data1 (base64)    │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  5. Return Response             │
│     {                           │
│       "successful": true,       │
│       "error_code": "",         │
│       "data": {                 │
│         "data1": "...",         │
│         "data2": "..."          │
│       }                         │
│     }                           │
└─────────────────────────────────┘
```

### Encryption Steps Explained

1. **Input Validation**: Validates the payload (max 2000 characters)
2. **AES Key Generation**: Creates a random 256-bit AES key
3. **Payload Encryption**: Encrypts the payload using AES-256-CBC with a random IV
4. **Key Protection**: Encrypts the AES key using RSA private key
5. **Response**: Returns both encrypted values (data1, data2)

## Decryption Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    DECRYPTION PROCESS                         │
└──────────────────────────────────────────────────────────────┘

Client Request
     │
     │ POST /get-decrypt-data
     │ { "data1": "...", "data2": "..." }
     ▼
┌─────────────────────┐
│  1. Validate Input  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────────────────┐
│  2. Decrypt AES Key with RSA    │
│     • Algorithm: RSA-1024       │
│     • Key Type: Public Key      │
│     • Input: data1 (base64)     │
│     • Output: AES key           │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  3. Decrypt Payload with AES    │
│     • Algorithm: AES-256-CBC    │
│     • Input: data2 (base64)     │
│     • Key: Decrypted AES key    │
│     • Extract IV from data2     │
│     • Output: "Hello World"     │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  4. Return Response             │
│     {                           │
│       "successful": true,       │
│       "error_code": "",         │
│       "data": {                 │
│         "payload": "Hello..."   │
│       }                         │
│     }                           │
└─────────────────────────────────┘
```

### Decryption Steps Explained

1. **Input Validation**: Validates data1 and data2 are present
2. **Key Recovery**: Decrypts data1 using RSA public key to retrieve the AES key
3. **Payload Decryption**: Decrypts data2 using the recovered AES key
4. **Response**: Returns the original payload

## API Endpoints

### 1. Health Check
```
GET /
```
Returns a simple greeting message to verify the API is running.

**Response:**
```json
"Hello World!"
```

### 2. Encrypt Data
```
POST /get-encrypt-data
```

**Request Body:**
```json
{
  "payload": "Your secret message"
}
```

**Success Response (200):**
```json
{
  "successful": true,
  "error_code": "",
  "data": {
    "data1": "base64_encrypted_aes_key",
    "data2": "base64_encrypted_payload"
  }
}
```

**Error Response (400 or 200 with error):**
```json
{
  "successful": false,
  "error_code": "ENCRYPTION_FAILED",
  "data": null
}
```

### 3. Decrypt Data
```
POST /get-decrypt-data
```

**Request Body:**
```json
{
  "data1": "base64_encrypted_aes_key",
  "data2": "base64_encrypted_payload"
}
```

**Success Response (200):**
```json
{
  "successful": true,
  "error_code": "",
  "data": {
    "payload": "Your secret message"
  }
}
```

**Error Response (400 or 200 with error):**
```json
{
  "successful": false,
  "error_code": "DECRYPTION_FAILED",
  "data": null
}
```

### 4. API Documentation
```
GET /api-docs
```
Interactive Swagger UI for testing the API endpoints.

## Project Setup

### Prerequisites

- Node.js (v18 or higher)
- pnpm (recommended) or npm

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd primo-rsa-gen
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Verify installation**
   ```bash
   pnpm run build
   ```

## Running the Application

### Development Mode (with hot-reload)
```bash
pnpm run start:dev
```

The application will start on `http://localhost:3000`

**Available endpoints:**
- API: `http://localhost:3000`
- Swagger Documentation: `http://localhost:3000/api-docs`

### Production Mode
```bash
# Build the application
pnpm run build

# Start production server
pnpm run start:prod
```

### Standard Mode
```bash
pnpm run start
```

## Testing

The project includes comprehensive unit tests covering all scenarios.

### Run All Tests
```bash
pnpm test
```

**Expected Output:**
```
Test Suites: 1 passed, 1 total
Tests:       36 passed, 36 total
```

### Test Coverage
```bash
pnpm run test:cov
```

### Watch Mode (for development)
```bash
pnpm run test:watch
```

### Test Categories

**Encryption Tests (11 tests):**
- ✅ Simple string encryption
- ✅ Empty string encryption
- ✅ Long string (1000 chars)
- ✅ Special characters
- ✅ Unicode characters
- ✅ JSON string encryption
- ✅ Randomness verification
- ✅ Base64 validation
- ✅ Error handling (service failure, RSA failure, AES failure)

**Decryption Tests (19 tests):**
- ✅ Successful decryption of all data types
- ✅ Data integrity verification
- ✅ Invalid/corrupted data handling
- ✅ Empty data handling
- ✅ Mismatched data handling
- ✅ Truncated data handling
- ✅ Modified data handling
- ✅ Multiple sequential operations
- ✅ Concurrent operations

**Response Format Tests (4 tests):**
- ✅ Success response structure
- ✅ Error response structure

## Project Structure

```
primo-rsa-gen/
├── src/
│   ├── dto/                          # Data Transfer Objects
│   │   ├── encrypt-data.dto.ts       # Encryption request/response DTOs
│   │   └── decrypt-data.dto.ts       # Decryption request/response DTOs
│   ├── services/                     # Business services
│   │   └── crypto.service.ts         # Cryptographic operations
│   ├── app.controller.ts             # API route handlers
│   ├── app.controller.spec.ts        # Controller unit tests
│   ├── app.service.ts                # Application business logic
│   ├── app.module.ts                 # Main application module
│   └── main.ts                       # Application entry point
├── test/                             # E2E tests
├── dist/                             # Compiled output
├── package.json                      # Dependencies and scripts
├── tsconfig.json                     # TypeScript configuration
├── nest-cli.json                     # NestJS CLI configuration
└── README.md                         # This file
```

## Response Format

All endpoints return a standardized response structure:

```typescript
{
  successful: boolean;      // Operation success status
  error_code: string;       // Error code (empty on success)
  data: object | null;      // Response data (null on error)
}
```

### Error Codes

- `ENCRYPTION_FAILED`: Encryption operation failed
- `DECRYPTION_FAILED`: Decryption operation failed


## Contact Author
- Name: Khris Bharmmano (khris-xp)
- Email: khrisbharmmano@gmail.com
