/**
 * Simple Endpoint URL Builder
 * Utility for building integration endpoint URLs with authentication helpers
 */

/**
 * Creates a URL builder instance
 * @param {Object} urlKeys - Environment to host mapping. Value can be string (host) or array [host, fullpath]
 * @param {string} basePath - Base path to append to URLs
 * @returns {Object} URL builder instance with build and auth methods
 */
export default function createUrlBuilder(urlKeys = {}, basePath = '') {
  return {
    env: urlKeys,
    basePath,

    /**
     * Builds a URL for the specified environment
     * @param {string} key - Environment key
     * @returns {string} Complete URL
     */
    build(key) {
      const value = this.env[key];

      if (!value) {
        throw new Error(`Environment key "${key}" not found`);
      }

      // If value is array, join and return
      if (Array.isArray(value)) {
        return value.join('');
      }

      // Otherwise, concatenate host with basePath
      return value + this.basePath;
    },

    /**
     * Generates Basic Auth header value with Base64 encoding
     * @param {string} username - Username
     * @param {string} password - Password
     * @returns {string} Basic auth header value
     */
    AuthBasicBase64(username, password) {
      const credentials = `${username}:${password}`;
      const encoded = Buffer.from(credentials).toString('base64');
      return `Basic ${encoded}`;
    },

    /**
     * Generates Bearer token header value
     * @param {string} token - Bearer token
     * @returns {string} Bearer auth header value
     */
    AuthBearer(token) {
      return `Bearer ${token}`;
    },

    /**
     * Generates custom token header value
     * @param {string} tokenName - Token type/name
     * @param {string} tokenValue - Token value
     * @returns {string} Custom auth header value
     */
    AuthToken(tokenName, tokenValue) {
      return `${tokenName} ${tokenValue}`;
    }
  };
}
