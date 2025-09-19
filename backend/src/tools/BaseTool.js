const NodeCache = require('node-cache');

class BaseTool {
  constructor(name, apiKey = null) {
    this.name = name;
    this.apiKey = apiKey;
    this.cache = new NodeCache({ stdTTL: 3600, checkperiod: 600 }); // Cache for 1 hour
    this.requestCount = 0;
    this.successCount = 0;
  }

  async execute(params) {
    const startTime = Date.now();
    this.requestCount++;

    try {
      // Check cache first
      const cacheKey = this.generateCacheKey(params);
      const cachedResult = this.cache.get(cacheKey);
      
      if (cachedResult) {
        console.log(`🎯 ${this.name}: Cache hit for ${cacheKey}`);
        return {
          ...cachedResult,
          cached: true,
          executionTime: Date.now() - startTime
        };
      }

      console.log(`🔧 ${this.name}: Executing with params:`, JSON.stringify(params, null, 2));
      
      // Execute tool-specific logic
      const result = await this.implement(params);
      
      // Add metadata
      const enhancedResult = {
        ...result,
        toolName: this.name,
        executionTime: Date.now() - startTime,
        cached: false,
        timestamp: new Date().toISOString()
      };

      // Cache successful results
      if (result && !result.error) {
        this.cache.set(cacheKey, enhancedResult);
        this.successCount++;
      }

      console.log(`✅ ${this.name}: Execution completed in ${enhancedResult.executionTime}ms`);
      return enhancedResult;

    } catch (error) {
      console.error(`❌ ${this.name}: Execution failed:`, error.message);
      
      const errorResult = {
        error: true,
        message: error.message,
        toolName: this.name,
        executionTime: Date.now() - startTime,
        timestamp: new Date().toISOString()
      };

      return errorResult;
    }
  }

  generateCacheKey(params) {
    // Create a deterministic cache key from parameters
    const sortedParams = JSON.stringify(params, Object.keys(params).sort());
    return `${this.name}_${Buffer.from(sortedParams).toString('base64')}`;
  }

  // Abstract method - must be implemented by subclasses
  async implement(params) {
    throw new Error('implement() method must be implemented by subclass');
  }

  // Utility methods for subclasses
  async makeRequest(url, options = {}) {
    const axios = require('axios');
    
    const defaultOptions = {
      timeout: 10000, // 10 seconds timeout
      headers: {
        'User-Agent': 'AutonomousTripAgent/1.0'
      }
    };

    const mergedOptions = { ...defaultOptions, ...options };

    try {
      const response = await axios(url, mergedOptions);
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`API Error: ${error.response.status} - ${error.response.data.message || error.response.statusText}`);
      } else if (error.request) {
        throw new Error('Network Error: No response received from API');
      } else {
        throw new Error(`Request Error: ${error.message}`);
      }
    }
  }

  // Validate required parameters
  validateRequiredParams(params, requiredParams) {
    const missingParams = requiredParams.filter(param => !params[param]);
    
    if (missingParams.length > 0) {
      throw new Error(`Missing required parameters: ${missingParams.join(', ')}`);
    }
  }

  // Get tool statistics
  getStats() {
    return {
      toolName: this.name,
      requestCount: this.requestCount,
      successCount: this.successCount,
      successRate: this.requestCount > 0 ? (this.successCount / this.requestCount * 100).toFixed(2) + '%' : '0%',
      cacheSize: this.cache.keys().length
    };
  }

  // Clear cache
  clearCache() {
    this.cache.flushAll();
    console.log(`🧹 ${this.name}: Cache cleared`);
  }

  // Health check
  async healthCheck() {
    try {
      // Basic health check - can be overridden by subclasses
      return {
        healthy: true,
        toolName: this.name,
        message: 'Tool is operational',
        stats: this.getStats()
      };
    } catch (error) {
      return {
        healthy: false,
        toolName: this.name,
        message: error.message,
        stats: this.getStats()
      };
    }
  }
}

module.exports = BaseTool;
