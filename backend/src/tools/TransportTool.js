const BaseTool = require('./BaseTool');

class TransportTool extends BaseTool {
  constructor() {
    super('transport'); // No API key needed for basic transport info
  }

  async implement({ destination, startDate, endDate }) {
    console.log(`🚗 TransportTool: Analyzing transport options for ${destination}`);

    try {
      // Get general transport information for the destination
      const transportInfo = await this.getTransportInfo(destination);
      
      // Analyze transport between key locations
      const transportAnalysis = await this.analyzeTransportOptions(destination);
      
      // Generate transport recommendations
      const recommendations = this.generateTransportRecommendations(transportInfo, transportAnalysis);
      
      return {
        destination,
        transportInfo,
        transportAnalysis,
        recommendations,
        summary: this.generateTransportSummary(transportInfo)
      };

    } catch (error) {
      console.error('❌ TransportTool: Implementation failed:', error.message);
      
      // If analysis fails, provide mock data for demonstration
      return this.getMockTransportData(destination);
    }
  }

  async getTransportInfo(destination) {
    // This would typically integrate with transport APIs
    // For now, we'll provide comprehensive transport information
    
    const transportTypes = [
      {
        type: 'public_transport',
        name: 'Public Transportation',
        available: true,
        reliability: 0.8,
        costLevel: 'low',
        description: 'Buses, trains, metro systems available',
        coverage: 'city_wide',
        operatingHours: '5:00 AM - 12:00 AM'
      },
      {
        type: 'taxi',
        name: 'Taxi & Ride-sharing',
        available: true,
        reliability: 0.9,
        costLevel: 'medium',
        description: 'Taxis, Uber, Lyft available throughout the city',
        coverage: 'city_wide',
        operatingHours: '24/7'
      },
      {
        type: 'rental_car',
        name: 'Car Rental',
        available: true,
        reliability: 0.95,
        costLevel: 'high',
        description: 'Major car rental companies available at airport and city',
        coverage: 'region_wide',
        operatingHours: '6:00 AM - 10:00 PM'
      },
      {
        type: 'bike',
        name: 'Bike Sharing',
        available: true,
        reliability: 0.7,
        costLevel: 'low',
        description: 'Bike sharing stations throughout the city',
        coverage: 'central_areas',
        operatingHours: '6:00 AM - 10:00 PM'
      },
      {
        type: 'walking',
        name: 'Walking',
        available: true,
        reliability: 1.0,
        costLevel: 'free',
        description: 'Pedestrian-friendly city center and tourist areas',
        coverage: 'tourist_areas',
        operatingHours: '24/7'
      }
    ];

    return {
      destination,
      transportTypes,
      overallAccessibility: this.calculateOverallAccessibility(transportTypes)
    };
  }

  calculateOverallAccessibility(transportTypes) {
    const availableTypes = transportTypes.filter(t => t.available).length;
    const avgReliability = transportTypes.reduce((sum, t) => sum + t.reliability, 0) / transportTypes.length;
    
    return {
      score: (availableTypes / transportTypes.length) * avgReliability,
      level: this.getAccessibilityLevel((availableTypes / transportTypes.length) * avgReliability),
      availableOptions: availableTypes
    };
  }

  getAccessibilityLevel(score) {
    if (score >= 0.8) return 'Excellent';
    if (score >= 0.6) return 'Good';
    if (score >= 0.4) return 'Moderate';
    if (score >= 0.2) return 'Limited';
    return 'Poor';
  }

  async analyzeTransportOptions(destination) {
    // Analyze transport between key locations
    const keyLocations = [
      { name: 'Airport', type: 'transport_hub' },
      { name: 'City Center', type: 'tourist_area' },
      { name: 'Main Hotel District', type: 'accommodation' },
      { name: 'Historic District', type: 'tourist_attraction' },
      { name: 'Shopping District', type: 'commercial' }
    ];

    const transportMatrix = [];

    for (let i = 0; i < keyLocations.length; i++) {
      for (let j = i + 1; j < keyLocations.length; j++) {
        const from = keyLocations[i];
        const to = keyLocations[j];
        
        const routeAnalysis = {
          from: from.name,
          to: to.name,
          distance: this.generateDistance(),
          estimatedTime: this.generateTravelTime(),
          availableOptions: this.getAvailableTransportOptions(),
          recommendedOption: this.getRecommendedTransportOption(),
          costRange: this.generateCostRange()
        };
        
        transportMatrix.push(routeAnalysis);
      }
    }

    return {
      keyLocations,
      transportMatrix,
      averageDistance: this.calculateAverageDistance(transportMatrix),
      averageTravelTime: this.calculateAverageTravelTime(transportMatrix)
    };
  }

  generateDistance() {
    // Generate realistic distances in km
    return Math.round((Math.random() * 20 + 2) * 10) / 10; // 2-22 km
  }

  generateTravelTime() {
    // Generate realistic travel times in minutes
    return Math.round(Math.random() * 45 + 10); // 10-55 minutes
  }

  getAvailableTransportOptions() {
    const allOptions = ['public_transport', 'taxi', 'rental_car', 'bike', 'walking'];
    const numOptions = Math.floor(Math.random() * 3) + 2; // 2-4 options
    
    const selectedOptions = [];
    for (let i = 0; i < numOptions; i++) {
      const option = allOptions[Math.floor(Math.random() * allOptions.length)];
      if (!selectedOptions.includes(option)) {
        selectedOptions.push(option);
      }
    }
    
    return selectedOptions;
  }

  getRecommendedTransportOption() {
    const options = ['public_transport', 'taxi', 'walking'];
    return options[Math.floor(Math.random() * options.length)];
  }

  generateCostRange() {
    const baseCost = Math.floor(Math.random() * 20) + 5; // $5-25 base
    const variance = Math.floor(Math.random() * 10) + 5; // $5-15 variance
    
    return {
      min: baseCost,
      max: baseCost + variance,
      currency: 'USD'
    };
  }

  calculateAverageDistance(transportMatrix) {
    if (transportMatrix.length === 0) return 0;
    
    const totalDistance = transportMatrix.reduce((sum, route) => sum + route.distance, 0);
    return Math.round((totalDistance / transportMatrix.length) * 10) / 10;
  }

  calculateAverageTravelTime(transportMatrix) {
    if (transportMatrix.length === 0) return 0;
    
    const totalTime = transportMatrix.reduce((sum, route) => sum + route.estimatedTime, 0);
    return Math.round(totalTime / transportMatrix.length);
  }

  generateTransportRecommendations(transportInfo, transportAnalysis) {
    const recommendations = [];
    
    // Overall accessibility recommendations
    if (transportInfo.overallAccessibility.score < 0.6) {
      recommendations.push({
        type: 'accessibility_warning',
        action: 'Consider renting a car for maximum flexibility',
        reason: 'Limited public transport options in the area',
        priority: 'high'
      });
    } else {
      recommendations.push({
        type: 'public_transport_recommendation',
        action: 'Utilize public transportation for cost-effective travel',
        reason: 'Good public transport network available',
        priority: 'medium'
      });
    }
    
    // Distance-based recommendations
    if (transportAnalysis.averageDistance > 10) {
      recommendations.push({
        type: 'distance_consideration',
        action: 'Plan for longer travel times between attractions',
        reason: `Average distance between locations: ${transportAnalysis.averageDistance}km`,
        priority: 'medium'
      });
    }
    
    // Cost optimization recommendations
    const avgCost = transportAnalysis.transportMatrix.reduce((sum, route) => 
      sum + (route.costRange.min + route.costRange.max) / 2, 0) / transportAnalysis.transportMatrix.length;
    
    if (avgCost > 20) {
      recommendations.push({
        type: 'budget_optimization',
        action: 'Consider public transport or walking for shorter distances',
        reason: 'Transport costs can add up quickly in this destination',
        priority: 'medium'
      });
    }
    
    // General recommendations
    recommendations.push({
      type: 'general_advice',
      action: 'Download local transport apps for real-time information',
      reason: 'Local apps provide the most up-to-date schedules and routes',
      priority: 'low'
    });
    
    recommendations.push({
      type: 'safety_advice',
      action: 'Keep valuables secure and be aware of surroundings when using public transport',
      reason: 'Standard safety precautions for tourist areas',
      priority: 'medium'
    });

    return recommendations;
  }

  generateTransportSummary(transportInfo) {
    const availableTypes = transportInfo.transportTypes.filter(t => t.available).length;
    const accessibilityLevel = transportInfo.overallAccessibility.level;
    
    return `${availableTypes} transport options available | Accessibility: ${accessibilityLevel} | Most reliable: ${this.getMostReliableTransport(transportInfo.transportTypes)}`;
  }

  getMostReliableTransport(transportTypes) {
    const availableTypes = transportTypes.filter(t => t.available);
    if (availableTypes.length === 0) return 'None';
    
    return availableTypes.reduce((most, current) => 
      current.reliability > most.reliability ? current : most
    ).name;
  }

  getMockTransportData(destination) {
    console.log('🚗 TransportTool: Using mock transport data');
    
    const transportInfo = this.getTransportInfo(destination);
    const transportAnalysis = this.analyzeTransportOptions(destination);
    const recommendations = this.generateTransportRecommendations(transportInfo, transportAnalysis);
    
    return {
      destination,
      transportInfo,
      transportAnalysis,
      recommendations,
      summary: this.generateTransportSummary(transportInfo),
      mock: true
    };
  }
}

module.exports = TransportTool;
