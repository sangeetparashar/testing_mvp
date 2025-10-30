/**
 * Circle API Configuration for Momento MVP
 * Handles sandbox and production configurations for Circle API integration
 */

export interface CircleConfig {
  apiKey: string;
  entityId?: string; // Made optional since not always required
  baseURL: string;
  environment: 'sandbox' | 'production';
}

export const getCircleConfig = (): CircleConfig => {
  const environment = process.env.CIRCLE_ENVIRONMENT || 'sandbox';
  
  if (environment === 'sandbox') {
    return {
      apiKey: process.env.CIRCLE_API_KEY_SANDBOX || '',
      entityId: process.env.CIRCLE_ENTITY_ID_SANDBOX || undefined, // Optional
      baseURL: process.env.CIRCLE_BASE_URL || 'https://api-sandbox.circle.com',
      environment: 'sandbox'
    };
  }
  
  // Production configuration (for future use)
  return {
    apiKey: process.env.CIRCLE_API_KEY_PRODUCTION || '',
    entityId: process.env.CIRCLE_ENTITY_ID_PRODUCTION || undefined, // Optional
    baseURL: 'https://api.circle.com',
    environment: 'production'
  };
};

export const validateCircleConfig = (config: CircleConfig): boolean => {
  if (!config.apiKey) {
    console.error('❌ CIRCLE_API_KEY_SANDBOX is required. Please check ENVIRONMENT_SETUP_KEYS.md');
    return false;
  }
  
  // Entity ID is optional - removed validation
  
  if (!config.apiKey.startsWith('SAND_API_KEY:') && config.environment === 'sandbox') {
    console.error('❌ Circle sandbox API key should start with "SAND_API_KEY:"');
    return false;
  }
  
  return true;
};

// Export singleton instance
export const circleConfig = getCircleConfig();

