const BaseTool = require('./BaseTool');

class CurrencyTool extends BaseTool {
  constructor() {
    super('currency', process.env.CURRENCY_API_KEY);
    this.baseUrl = 'https://api.exchangerate-api.com/v4';
  }

  async implement({ destination, budget = 'mid-range' }) {
    console.log(`💱 CurrencyTool: Analyzing currency for ${destination}`);

    try {
      // Get destination currency information
      const currencyInfo = await this.getCurrencyInfo(destination);
      
      // Get current exchange rates
      const exchangeRates = await this.getExchangeRates(currencyInfo.currency);
      
      // Analyze budget implications
      const budgetAnalysis = this.analyzeBudgetImplications(exchangeRates, budget);
      
      // Generate currency recommendations
      const recommendations = this.generateCurrencyRecommendations(currencyInfo, exchangeRates, budgetAnalysis);
      
      return {
        destination,
        currencyInfo,
        exchangeRates,
        budgetAnalysis,
        recommendations,
        summary: this.generateCurrencySummary(currencyInfo, exchangeRates)
      };

    } catch (error) {
      console.error('❌ CurrencyTool: Implementation failed:', error.message);
      
      // If API fails, provide mock data for demonstration
      return this.getMockCurrencyData(destination, budget);
    }
  }

  async getCurrencyInfo(destination) {
    // Map destinations to their currencies
    const destinationCurrencyMap = {
      'paris': { currency: 'EUR', country: 'France', symbol: '€' },
      'london': { currency: 'GBP', country: 'United Kingdom', symbol: '£' },
      'tokyo': { currency: 'JPY', country: 'Japan', symbol: '¥' },
      'new york': { currency: 'USD', country: 'United States', symbol: '$' },
      'bali': { currency: 'IDR', country: 'Indonesia', symbol: 'Rp' },
      'rome': { currency: 'EUR', country: 'Italy', symbol: '€' },
      'barcelona': { currency: 'EUR', country: 'Spain', symbol: '€' },
      'dubai': { currency: 'AED', country: 'UAE', symbol: 'د.إ' },
      'singapore': { currency: 'SGD', country: 'Singapore', symbol: 'S$' },
      'sydney': { currency: 'AUD', country: 'Australia', symbol: 'A$' }
    };

    const normalizedName = destination.toLowerCase().trim();
    
    // Check for exact matches
    if (destinationCurrencyMap[normalizedName]) {
      return {
        ...destinationCurrencyMap[normalizedName],
        destination
      };
    }

    // Check for partial matches
    for (const [city, currencyData] of Object.entries(destinationCurrencyMap)) {
      if (normalizedName.includes(city)) {
        return {
          ...currencyData,
          destination
        };
      }
    }

    // Default to USD if no match found
    return {
      currency: 'USD',
      country: 'United States',
      symbol: '$',
      destination
    };
  }

  async getExchangeRates(targetCurrency) {
    try {
      if (!this.apiKey) {
        console.log('💱 CurrencyTool: No API key provided, using mock data');
        return this.getMockExchangeRates(targetCurrency);
      }

      const url = `${this.baseUrl}/latest/${targetCurrency}`;
      const params = {
        api_key: this.apiKey
      };

      const response = await this.makeRequest(url, { params });
      
      if (response.rates) {
        // Focus on major currencies
        const majorCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY'];
        const relevantRates = {};
        
        majorCurrencies.forEach(currency => {
          if (response.rates[currency]) {
            relevantRates[currency] = {
              rate: response.rates[currency],
              trend: this.generateMockTrend(),
              change24h: this.generateMockChange()
            };
          }
        });

        return {
          baseCurrency: targetCurrency,
          rates: relevantRates,
          lastUpdated: response.time_last_update_utc || new Date().toISOString(),
          provider: 'ExchangeRate-API'
        };
      }

      return this.getMockExchangeRates(targetCurrency);

    } catch (error) {
      console.warn('⚠️ CurrencyTool: API call failed, using mock data');
      return this.getMockExchangeRates(targetCurrency);
    }
  }

  generateMockTrend() {
    const trends = ['up', 'down', 'stable'];
    return trends[Math.floor(Math.random() * trends.length)];
  }

  generateMockChange() {
    return (Math.random() * 4 - 2).toFixed(2); // -2% to +2%
  }

  getMockExchangeRates(targetCurrency) {
    // Generate realistic mock exchange rates
    const baseRates = {
      'USD': { USD: 1.0, EUR: 0.85, GBP: 0.73, JPY: 110.0, AUD: 1.35, CAD: 1.25, CHF: 0.92, CNY: 6.45 },
      'EUR': { USD: 1.18, EUR: 1.0, GBP: 0.86, JPY: 129.5, AUD: 1.59, CAD: 1.47, CHF: 1.08, CNY: 7.59 },
      'GBP': { USD: 1.37, EUR: 1.16, GBP: 1.0, JPY: 150.5, AUD: 1.85, CAD: 1.71, CHF: 1.26, CNY: 8.83 },
      'JPY': { USD: 0.0091, EUR: 0.0077, GBP: 0.0066, JPY: 1.0, AUD: 0.0123, CAD: 0.0114, CHF: 0.0084, CNY: 0.0587 },
      'AUD': { USD: 0.74, EUR: 0.63, GBP: 0.54, JPY: 81.4, AUD: 1.0, CAD: 0.93, CHF: 0.68, CNY: 4.78 },
      'CAD': { USD: 0.80, EUR: 0.68, GBP: 0.58, JPY: 87.8, AUD: 1.08, CAD: 1.0, CHF: 0.74, CNY: 5.16 },
      'CHF': { USD: 1.09, EUR: 0.93, GBP: 0.79, JPY: 119.6, AUD: 1.47, CAD: 1.36, CHF: 1.0, CNY: 7.01 },
      'CNY': { USD: 0.155, EUR: 0.132, GBP: 0.113, JPY: 17.05, AUD: 0.209, CAD: 0.194, CHF: 0.143, CNY: 1.0 }
    };

    const rates = baseRates[targetCurrency] || baseRates['USD'];
    
    const relevantRates = {};
    Object.keys(rates).forEach(currency => {
      if (currency !== targetCurrency) {
        relevantRates[currency] = {
          rate: rates[currency],
          trend: this.generateMockTrend(),
          change24h: this.generateMockChange()
        };
      }
    });

    return {
      baseCurrency: targetCurrency,
      rates: relevantRates,
      lastUpdated: new Date().toISOString(),
      provider: 'Mock Data'
    };
  }

  analyzeBudgetImplications(exchangeRates, budget) {
    // Define budget ranges in USD
    const budgetRanges = {
      'budget': { min: 50, max: 100, daily: 70 },
      'mid-range': { min: 100, max: 250, daily: 175 },
      'luxury': { min: 250, max: 500, daily: 375 }
    };

    const budgetInfo = budgetRanges[budget] || budgetRanges['mid-range'];
    const baseCurrency = exchangeRates.baseCurrency;
    
    // Convert budget ranges to local currency
    const usdToLocalRate = exchangeRates.rates['USD'] ? 1 / exchangeRates.rates['USD'].rate : 1;
    
    const localBudget = {
      min: Math.round(budgetInfo.min * usdToLocalRate),
      max: Math.round(budgetInfo.max * usdToLocalRate),
      daily: Math.round(budgetInfo.daily * usdToLocalRate),
      currency: baseCurrency
    };

    // Calculate purchasing power comparison
    const purchasingPower = this.calculatePurchasingPower(exchangeRates);
    
    // Cost of living adjustment
    const costOfLivingAdjustment = this.getCostOfLivingAdjustment(baseCurrency);
    
    return {
      originalBudget: budgetInfo,
      localBudget,
      exchangeRate: usdToLocalRate,
      purchasingPower,
      costOfLivingAdjustment,
      budgetCategory: budget
    };
  }

  calculatePurchasingPower(exchangeRates) {
    // Simplified purchasing power calculation
    // In reality, this would use PPP (Purchasing Power Parity) data
    const baseCurrency = exchangeRates.baseCurrency;
    
    const pppMultipliers = {
      'USD': 1.0,
      'EUR': 0.9,
      'GBP': 0.85,
      'JPY': 0.7,
      'AUD': 0.95,
      'CAD': 0.92,
      'CHF': 0.88,
      'CNY': 0.3,
      'IDR': 0.2,
      'AED': 0.8,
      'SGD': 0.93
    };

    const multiplier = pppMultipliers[baseCurrency] || 1.0;
    
    return {
      multiplier,
      description: this.getPurchasingPowerDescription(multiplier),
      relativeCost: this.getRelativeCostDescription(multiplier)
    };
  }

  getPurchasingPowerDescription(multiplier) {
    if (multiplier >= 1.2) return 'High purchasing power - your money goes further';
    if (multiplier >= 0.8) return 'Moderate purchasing power - similar to home';
    if (multiplier >= 0.5) return 'Lower purchasing power - things cost more';
    return 'Low purchasing power - significantly more expensive';
  }

  getRelativeCostDescription(multiplier) {
    if (multiplier >= 1.2) return 'Generally cheaper than home';
    if (multiplier >= 0.8) return 'Similar costs to home';
    if (multiplier >= 0.5) return 'Generally more expensive than home';
    return 'Significantly more expensive than home';
  }

  getCostOfLivingAdjustment(currency) {
    // Simplified cost of living adjustments
    const adjustments = {
      'USD': 1.0,
      'EUR': 1.1,
      'GBP': 1.2,
      'JPY': 1.3,
      'AUD': 1.15,
      'CAD': 1.05,
      'CHF': 1.25,
      'CNY': 0.6,
      'IDR': 0.4,
      'AED': 0.9,
      'SGD': 1.1
    };

    return adjustments[currency] || 1.0;
  }

  generateCurrencyRecommendations(currencyInfo, exchangeRates, budgetAnalysis) {
    const recommendations = [];
    
    // Exchange rate recommendations
    const usdRate = exchangeRates.rates['USD'];
    if (usdRate) {
      if (usdRate.rate > 1.5) {
        recommendations.push({
          type: 'favorable_exchange',
          action: 'Take advantage of favorable exchange rates',
          reason: `Strong ${currencyInfo.currency} vs USD (1 USD = ${usdRate.rate.toFixed(2)} ${currencyInfo.currency})`,
          priority: 'high'
        });
      } else if (usdRate.rate < 0.7) {
        recommendations.push({
          type: 'unfavorable_exchange',
          action: 'Budget more carefully due to unfavorable exchange rates',
          reason: `Weak ${currencyInfo.currency} vs USD (1 USD = ${usdRate.rate.toFixed(2)} ${currencyInfo.currency})`,
          priority: 'high'
        });
      }
    }
    
    // Purchasing power recommendations
    if (budgetAnalysis.purchasingPower.multiplier > 1.1) {
      recommendations.push({
        type: 'high_purchasing_power',
        action: 'Consider upgrading experiences or extending your stay',
        reason: budgetAnalysis.purchasingPower.description,
        priority: 'medium'
      });
    } else if (budgetAnalysis.purchasingPower.multiplier < 0.7) {
      recommendations.push({
        type: 'low_purchasing_power',
        action: 'Look for budget-friendly options and deals',
        reason: budgetAnalysis.purchasingPower.description,
        priority: 'medium'
      });
    }
    
    // Payment method recommendations
    recommendations.push({
      type: 'payment_advice',
      action: 'Notify your bank about international travel and check foreign transaction fees',
      reason: 'Avoid unexpected fees and card blocks while traveling',
      priority: 'medium'
    });
    
    recommendations.push({
      type: 'cash_recommendation',
      action: 'Carry some local currency for small purchases and emergencies',
      reason: 'Not all places accept cards, especially in tourist areas',
      priority: 'low'
    });
    
    // Budget adjustment recommendations
    if (budgetAnalysis.costOfLivingAdjustment > 1.2) {
      recommendations.push({
        type: 'budget_adjustment',
        action: 'Increase budget by 20-30% for higher cost of living',
        reason: 'Destination has significantly higher costs than average',
        priority: 'high'
      });
    } else if (budgetAnalysis.costOfLivingAdjustment < 0.7) {
      recommendations.push({
        type: 'budget_opportunity',
        action: 'Consider extending your trip or upgrading accommodations',
        reason: 'Destination offers good value for money',
        priority: 'medium'
      });
    }

    return recommendations;
  }

  generateCurrencySummary(currencyInfo, exchangeRates) {
    const usdRate = exchangeRates.rates['USD'];
    const exchangeRateText = usdRate ? 
      `1 USD = ${usdRate.rate.toFixed(2)} ${currencyInfo.currency}` : 
      'Exchange rate data unavailable';
    
    return `${currencyInfo.currency} (${currencyInfo.symbol}) | ${exchangeRateText} | Last updated: ${new Date(exchangeRates.lastUpdated).toLocaleDateString()}`;
  }

  getMockCurrencyData(destination, budget) {
    console.log('💱 CurrencyTool: Using mock currency data');
    
    const currencyInfo = this.getCurrencyInfo(destination);
    const exchangeRates = this.getMockExchangeRates(currencyInfo.currency);
    const budgetAnalysis = this.analyzeBudgetImplications(exchangeRates, budget);
    const recommendations = this.generateCurrencyRecommendations(currencyInfo, exchangeRates, budgetAnalysis);
    
    return {
      destination,
      currencyInfo,
      exchangeRates,
      budgetAnalysis,
      recommendations,
      summary: this.generateCurrencySummary(currencyInfo, exchangeRates),
      mock: true
    };
  }
}

module.exports = CurrencyTool;
