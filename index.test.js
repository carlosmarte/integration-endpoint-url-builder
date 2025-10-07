import { jest } from '@jest/globals';
import createUrlBuilder from './index.js';

describe('Simple Endpoint URL Builder', () => {
  describe('URL Building', () => {
    describe('String-based URLs', () => {
      test('should build URL with host and basePath', () => {
        const builder = createUrlBuilder(
          {
            dev: 'https://dev.api.example.com',
            prod: 'https://api.example.com'
          },
          '/v1/users'
        );

        expect(builder.build('dev')).toBe('https://dev.api.example.com/v1/users');
        expect(builder.build('prod')).toBe('https://api.example.com/v1/users');
      });

      test('should build URL without basePath', () => {
        const builder = createUrlBuilder({
          dev: 'https://dev.api.example.com'
        });

        expect(builder.build('dev')).toBe('https://dev.api.example.com');
      });

      test('should build URL with empty basePath', () => {
        const builder = createUrlBuilder(
          {
            dev: 'https://dev.api.example.com'
          },
          ''
        );

        expect(builder.build('dev')).toBe('https://dev.api.example.com');
      });
    });

    describe('Array-based URLs', () => {
      test('should build URL from array by joining elements', () => {
        const builder = createUrlBuilder({
          dev: ['https://dev.api.example.com', '/v2/special/endpoint'],
          prod: ['https://api.example.com', '/v2/special/endpoint']
        });

        expect(builder.build('dev')).toBe('https://dev.api.example.com/v2/special/endpoint');
        expect(builder.build('prod')).toBe('https://api.example.com/v2/special/endpoint');
      });

      test('should join array with multiple parts', () => {
        const builder = createUrlBuilder({
          custom: ['https://api.example.com', '/v1', '/users', '/profile']
        });

        expect(builder.build('custom')).toBe('https://api.example.com/v1/users/profile');
      });

      test('should handle single element array', () => {
        const builder = createUrlBuilder({
          single: ['https://api.example.com']
        });

        expect(builder.build('single')).toBe('https://api.example.com');
      });
    });

    describe('Error handling', () => {
      test('should throw error for non-existent environment key', () => {
        const builder = createUrlBuilder({
          dev: 'https://dev.api.example.com'
        });

        expect(() => builder.build('prod')).toThrow('Environment key "prod" not found');
      });

      test('should throw error for undefined key', () => {
        const builder = createUrlBuilder({
          dev: 'https://dev.api.example.com'
        });

        expect(() => builder.build('staging')).toThrow('Environment key "staging" not found');
      });
    });

    describe('Mixed configurations', () => {
      test('should handle both string and array values in same config', () => {
        const builder = createUrlBuilder(
          {
            dev: 'https://dev.api.example.com',
            special: ['https://special.api.example.com', '/custom/path']
          },
          '/v1'
        );

        expect(builder.build('dev')).toBe('https://dev.api.example.com/v1');
        expect(builder.build('special')).toBe('https://special.api.example.com/custom/path');
      });
    });
  });

  describe('Authentication Methods', () => {
    let builder;

    beforeEach(() => {
      builder = createUrlBuilder({
        dev: 'https://dev.api.example.com'
      }, '/v1');
    });

    describe('AuthBasicBase64', () => {
      test('should generate correct Basic auth header', () => {
        const result = builder.AuthBasicBase64('username', 'password');
        expect(result).toBe('Basic dXNlcm5hbWU6cGFzc3dvcmQ=');
      });

      test('should encode special characters correctly', () => {
        const result = builder.AuthBasicBase64('user@example.com', 'p@ssw0rd!');
        const expected = 'Basic ' + Buffer.from('user@example.com:p@ssw0rd!').toString('base64');
        expect(result).toBe(expected);
      });

      test('should handle empty password', () => {
        const result = builder.AuthBasicBase64('username', '');
        const expected = 'Basic ' + Buffer.from('username:').toString('base64');
        expect(result).toBe(expected);
      });

      test('should handle empty username', () => {
        const result = builder.AuthBasicBase64('', 'password');
        const expected = 'Basic ' + Buffer.from(':password').toString('base64');
        expect(result).toBe(expected);
      });

      test('should handle both empty credentials', () => {
        const result = builder.AuthBasicBase64('', '');
        const expected = 'Basic ' + Buffer.from(':').toString('base64');
        expect(result).toBe(expected);
      });
    });

    describe('AuthBearer', () => {
      test('should generate correct Bearer token header', () => {
        const result = builder.AuthBearer('my-jwt-token-here');
        expect(result).toBe('Bearer my-jwt-token-here');
      });

      test('should handle long tokens', () => {
        const longToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
        const result = builder.AuthBearer(longToken);
        expect(result).toBe(`Bearer ${longToken}`);
      });

      test('should handle empty token', () => {
        const result = builder.AuthBearer('');
        expect(result).toBe('Bearer ');
      });
    });

    describe('AuthToken', () => {
      test('should generate correct custom token header', () => {
        const result = builder.AuthToken('X-API-Key', 'abc123xyz');
        expect(result).toBe('X-API-Key abc123xyz');
      });

      test('should handle different token types', () => {
        expect(builder.AuthToken('ApiKey', 'secret-key')).toBe('ApiKey secret-key');
        expect(builder.AuthToken('Token', 'my-token')).toBe('Token my-token');
        expect(builder.AuthToken('Custom-Auth', 'custom-value')).toBe('Custom-Auth custom-value');
      });

      test('should handle empty token name', () => {
        const result = builder.AuthToken('', 'value');
        expect(result).toBe(' value');
      });

      test('should handle empty token value', () => {
        const result = builder.AuthToken('TokenName', '');
        expect(result).toBe('TokenName ');
      });

      test('should handle both empty', () => {
        const result = builder.AuthToken('', '');
        expect(result).toBe(' ');
      });
    });
  });

  describe('Builder Instance', () => {
    test('should maintain separate state for multiple instances', () => {
      const builder1 = createUrlBuilder(
        { dev: 'https://api1.example.com' },
        '/v1'
      );

      const builder2 = createUrlBuilder(
        { dev: 'https://api2.example.com' },
        '/v2'
      );

      expect(builder1.build('dev')).toBe('https://api1.example.com/v1');
      expect(builder2.build('dev')).toBe('https://api2.example.com/v2');
    });

    test('should have access to env property', () => {
      const urlKeys = { dev: 'https://dev.api.example.com' };
      const builder = createUrlBuilder(urlKeys, '/v1');

      expect(builder.env).toEqual(urlKeys);
    });

    test('should have access to basePath property', () => {
      const builder = createUrlBuilder({}, '/v1/users');

      expect(builder.basePath).toBe('/v1/users');
    });

    test('should handle empty urlKeys object', () => {
      const builder = createUrlBuilder({}, '/v1');

      expect(() => builder.build('any')).toThrow('Environment key "any" not found');
    });

    test('should work without any parameters', () => {
      const builder = createUrlBuilder();

      expect(builder.env).toEqual({});
      expect(builder.basePath).toBe('');
    });
  });

  describe('Integration Tests', () => {
    test('should work in realistic API scenario', () => {
      const api = createUrlBuilder(
        {
          dev: 'https://dev.api.example.com',
          staging: 'https://staging.api.example.com',
          prod: 'https://api.example.com'
        },
        '/api/v1'
      );

      const devUrl = api.build('dev');
      const authHeader = api.AuthBearer('test-token-123');

      expect(devUrl).toBe('https://dev.api.example.com/api/v1');
      expect(authHeader).toBe('Bearer test-token-123');
    });

    test('should work with array-based URLs and auth', () => {
      const api = createUrlBuilder({
        custom: ['https://custom.api.example.com', '/special/v2/endpoint']
      });

      const url = api.build('custom');
      const basicAuth = api.AuthBasicBase64('admin', 'secret');

      expect(url).toBe('https://custom.api.example.com/special/v2/endpoint');
      expect(basicAuth).toBe('Basic YWRtaW46c2VjcmV0');
    });

    test('should support all auth methods on same instance', () => {
      const api = createUrlBuilder({ dev: 'https://api.example.com' }, '/v1');

      const basic = api.AuthBasicBase64('user', 'pass');
      const bearer = api.AuthBearer('token123');
      const custom = api.AuthToken('X-Custom', 'value');

      expect(basic).toContain('Basic ');
      expect(bearer).toBe('Bearer token123');
      expect(custom).toBe('X-Custom value');
    });
  });
});
