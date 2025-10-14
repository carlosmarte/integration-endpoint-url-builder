# Simple Endpoint URL Builder

A lightweight utility package for building integration endpoint URLs with built-in authentication helpers.

## Installation

```bash
npm install @thinkeloquent/simple-endpoint-url-builder
```

## Features

- Build URLs from environment configurations
- Support for simple host + basePath or full URL arrays
- Built-in authentication header generators
- ESM module support

## Usage

### Basic URL Building

```javascript
import createUrlBuilder from '@thinkeloquent/simple-endpoint-url-builder';

// Create builder with environment URLs and base path
const builder = createUrlBuilder(
  {
    dev: 'https://dev.api.example.com',
    staging: 'https://staging.api.example.com',
    prod: 'https://api.example.com'
  },
  '/v1/users'
);

// Build URLs for different environments
console.log(builder.build('dev'));     // https://dev.api.example.com/v1/users
console.log(builder.build('staging')); // https://staging.api.example.com/v1/users
console.log(builder.build('prod'));    // https://api.example.com/v1/users
```

### Array-based URL Building

When you need more control over the full URL structure, use arrays:

```javascript
const builder = createUrlBuilder({
  dev: ['https://dev.api.example.com', '/v2/special/endpoint'],
  prod: ['https://api.example.com', '/v2/special/endpoint']
});

console.log(builder.build('dev'));  // https://dev.api.example.com/v2/special/endpoint
console.log(builder.build('prod')); // https://api.example.com/v2/special/endpoint
```

### Authentication Helpers

#### Basic Authentication

```javascript
const authHeader = builder.AuthBasicBase64('username', 'password');
console.log(authHeader); // Basic dXNlcm5hbWU6cGFzc3dvcmQ=

// Use in fetch
fetch(builder.build('prod'), {
  headers: {
    'Authorization': builder.AuthBasicBase64('admin', 'secret123')
  }
});
```

#### Bearer Token

```javascript
const authHeader = builder.AuthBearer('your-jwt-token-here');
console.log(authHeader); // Bearer your-jwt-token-here

// Use in fetch
fetch(builder.build('prod'), {
  headers: {
    'Authorization': builder.AuthBearer(token)
  }
});
```

#### Custom Token Authentication

```javascript
const authHeader = builder.AuthToken('X-API-Key', 'abc123xyz');
console.log(authHeader); // X-API-Key abc123xyz

// Use in fetch
fetch(builder.build('prod'), {
  headers: {
    'Authorization': builder.AuthToken('ApiKey', apiKey)
  }
});
```

### Complete Example

```javascript
import createUrlBuilder from '@thinkeloquent/simple-endpoint-url-builder';

const api = createUrlBuilder(
  {
    dev: 'https://dev.api.example.com',
    prod: 'https://api.example.com'
  },
  '/api/v1'
);

const currentEnv = process.env.NODE_ENV === 'production' ? 'prod' : 'dev';

async function getUsers() {
  const response = await fetch(api.build(currentEnv) + '/users', {
    headers: {
      'Authorization': api.AuthBearer(process.env.API_TOKEN),
      'Content-Type': 'application/json'
    }
  });
  return response.json();
}
```

## API Reference

### `createUrlBuilder(urlKeys, basePath)`

Creates a new URL builder instance.

**Parameters:**
- `urlKeys` (Object): Environment-to-host mapping
  - Key: environment name (string)
  - Value: host URL (string) or [host, fullpath] (array)
- `basePath` (string): Base path to append when using string values

**Returns:** URL builder instance

### `builder.build(key)`

Builds a complete URL for the specified environment.

**Parameters:**
- `key` (string): Environment key from urlKeys

**Returns:** Complete URL (string)

### `builder.AuthBasicBase64(username, password)`

Generates Basic Authentication header value with Base64 encoding.

**Parameters:**
- `username` (string): Username
- `password` (string): Password

**Returns:** Basic auth header value (string)

### `builder.AuthBearer(token)`

Generates Bearer token authentication header value.

**Parameters:**
- `token` (string): Bearer token

**Returns:** Bearer auth header value (string)

### `builder.AuthToken(tokenName, tokenValue)`

Generates custom token authentication header value.

**Parameters:**
- `tokenName` (string): Token type/name
- `tokenValue` (string): Token value

**Returns:** Custom auth header value (string)

## License

ISC
