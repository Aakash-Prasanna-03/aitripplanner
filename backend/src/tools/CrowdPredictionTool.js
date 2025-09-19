const BaseTool = require('./BaseTool');

class CrowdPredictionTool extends BaseTool {
  constructor() {
    super('crowds', process.env.GOOGLE_PLACES_API_KEY);
    this.baseUrl = 'https://maps.googleapis.com/maps/api/place';
  }

  async implement({ destination, startDate, endDate }) {
    this.validateRequiredParams({ destination, startDate, endDate }, ['destination', 'startDate', 'endDate']);

    console.log(`👥 CrowdPredictionTool: Analyzing crowd levels for ${destination} from ${startDate} to ${endDate}`);

    try {
      // Get popular attractions in the destination
      const attractions = await this.getPopularAttractions(destination);
      
      // Predict crowd levels for each date
      const crowdPredictions = await this.predictCrowdLevels(attractions, startDate, endDate);
      
      // Generate crowd avoidance strategies
      const strategies = this.generateCrowdStrategies(crowdPredictions);
      
      // Find optimal visiting times
      const optimalTimes = this.findOptimalVisitTimes(crowdPredictions);
      
      return {
        destination,
        attractions,
        predictions: crowdPredictions,
        strategies,
        optimalTimes,
        summary: this.generateCrowdSummary(crowdPredictions)
      };

    } catch (error) {
      console.error('❌ CrowdPredictionTool: Implementation failed:', error.message);
      
      // If API fails, provide mock data for demonstration
      return this.getMockCrowdData(destination, startDate, endDate);
    }
  }

  async getPopularAttractions(destination) {
    try {
      if (!this.apiKey) {
        console.log('👥 CrowdPredictionTool: No API key provided, using mock data');
        return this.getMockAttractions(destination);
      }

      // Search for tourist attractions
      const url = `${this.baseUrl}/textsearch/json`;
      const params = {
        query: `tourist attractions in ${destination}`,
        key: this.apiKey,
        type: 'tourist_attraction',
        rankby: 'prominence'
      };

      const response = await this.makeRequest(url, { params });
      
      if (response.results && response.results.length > 0) {
        return response.results.slice(0, 10).map(place => ({
          id: place.place_id,
          name: place.name,
          rating: place.rating || 0,
          totalRatings: place.user_ratings_total || 0,
          popularity: this.calculatePopularityScore(place),
          location: place.geometry.location,
          vicinity: place.vicinity
        }));
      }

      return this.getMockAttractions(destination);

    } catch (error) {
      console.warn('⚠️ CrowdPredictionTool: API call failed, using mock data');
      return this.getMockAttractions(destination);
    }
  }

  calculatePopularityScore(place) {
    // Calculate a popularity score based on rating and number of reviews
    const ratingScore = (place.rating || 0) / 5; // Normalize to 0-1
    const reviewScore = Math.min((place.user_ratings_total || 0) / 1000, 1); // Cap at 1000 reviews
    
    return (ratingScore * 0.6 + reviewScore * 0.4);
  }

  getMockAttractions(destination) {
    // Generate realistic mock attractions data
    const mockAttractions = [
      {
        id: 'mock_attraction_1',
        name: `${destination} Historic Center`,
        rating: 4.5,
        totalRatings: 2500,
        popularity: 0.8,
        location: { lat: 40.7128, lng: -74.0060 },
        vicinity: destination
      },
      {
        id: 'mock_attraction_2',
        name: `${destination} National Museum`,
        rating: 4.3,
        totalRatings: 1800,
        popularity: 0.7,
        location: { lat: 40.7589, lng: -73.9851 },
        vicinity: destination
      },
      {
        id: 'mock_attraction_3',
        name: `${destination} Botanical Gardens`,
        rating: 4.6,
        totalRatings: 1200,
        popularity: 0.6,
        location: { lat: 40.7829, lng: -73.9654 },
        vicinity: destination
      },
      {
        id: 'mock_attraction_4',
        name: `${destination} Central Park`,
        rating: 4.4,
        totalRatings: 3200,
        popularity: 0.9,
        location: { lat: 40.785091, lng: -73.968285 },
        vicinity: destination
      },
      {
        id: 'mock_attraction_5',
        name: `${destination} Art Gallery`,
        rating: 4.2,
        totalRatings: 900,
        popularity: 0.5,
        location: { lat: 40.7794, lng: -73.9632 },
        vicinity: destination
      }
    ];

    return mockAttractions;
  }

  async predictCrowdLevels(attractions, startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    const predictions = [];

    for (let i = 0; i < daysDiff; i++) {
      const currentDate = new Date(start);
      currentDate.setDate(start.getDate() + i);
      const dateString = currentDate.toISOString().split('T')[0];
      
      const dayPredictions = {
        date: dateString,
        dayOfWeek: currentDate.toLocaleDateString('en-US', { weekday: 'long' }),
        attractions: []
      };

      // Predict crowd levels for each attraction
      attractions.forEach(attraction => {
        const crowdLevel = this.predictDailyCrowdLevel(attraction, currentDate);
        const timeSlots = this.predictTimeSlotCrowds(attraction, currentDate);
        
        dayPredictions.attractions.push({
          attractionId: attraction.id,
          attractionName: attraction.name,
          overallCrowdLevel: crowdLevel,
          timeSlots: timeSlots,
          recommendations: this.generateAttractionRecommendations(crowdLevel, timeSlots)
        });
      });

      // Calculate overall crowd level for the day
      dayPredictions.overallCrowdLevel = this.calculateDayOverallCrowd(dayPredictions.attractions);
      
      predictions.push(dayPredictions);
    }

    return predictions;
  }

  predictDailyCrowdLevel(attraction, date) {
    // Base crowd level on attraction popularity
    let baseCrowd = attraction.popularity;
    
    // Adjust for day of week
    const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
    const dayMultiplier = this.getDayOfWeekMultiplier(dayOfWeek);
    
    // Adjust for seasonality (simplified)
    const month = date.getMonth();
    const seasonMultiplier = this.getSeasonMultiplier(month);
    
    // Add some randomness for realism
    const randomFactor = 0.9 + (Math.random() * 0.2); // ±10%
    
    const finalCrowd = Math.min(1, Math.max(0, baseCrowd * dayMultiplier * seasonMultiplier * randomFactor));
    
    return {
      level: finalCrowd,
      category: this.getCrowdCategory(finalCrowd),
      confidence: 0.75 // 75% confidence in predictions
    };
  }

  getDayOfWeekMultiplier(dayOfWeek) {
    // Weekend days typically have higher crowds
    const multipliers = {
      0: 1.1, // Sunday
      1: 0.7, // Monday
      2: 0.6, // Tuesday
      3: 0.7, // Wednesday
      4: 0.8, // Thursday
      5: 1.2, // Friday
      6: 1.3  // Saturday
    };
    
    return multipliers[dayOfWeek] || 1.0;
  }

  getSeasonMultiplier(month) {
    // Peak tourist seasons have higher crowds
    // This is a simplified model - in reality, this varies by location
    const multipliers = {
      0: 0.8,  // January - off-peak
      1: 0.7,  // February - off-peak
      2: 0.8,  // March - shoulder
      3: 1.1,  // April - peak
      4: 1.2,  // May - peak
      5: 1.3,  // June - peak
      6: 1.4,  // July - peak
      7: 1.4,  // August - peak
      8: 1.2,  // September - shoulder
      9: 1.0,  // October - shoulder
      10: 0.9, // November - off-peak
      11: 0.9  // December - holiday season
    };
    
    return multipliers[month] || 1.0;
  }

  getCrowdCategory(level) {
    if (level >= 0.8) return 'Very High';
    if (level >= 0.6) return 'High';
    if (level >= 0.4) return 'Moderate';
    if (level >= 0.2) return 'Low';
    return 'Very Low';
  }

  predictTimeSlotCrowds(attraction, date) {
    const timeSlots = [
      { time: 'Early Morning (6-9 AM)', baseMultiplier: 0.4 },
      { time: 'Morning (9-12 PM)', baseMultiplier: 0.7 },
      { time: 'Lunch (12-2 PM)', baseMultiplier: 0.8 },
      { time: 'Afternoon (2-5 PM)', baseMultiplier: 1.0 },
      { time: 'Evening (5-8 PM)', baseMultiplier: 1.1 },
      { time: 'Night (8-11 PM)', baseMultiplier: 0.6 }
    ];

    return timeSlots.map(slot => {
      const crowdLevel = this.predictDailyCrowdLevel(attraction, date).level * slot.baseMultiplier;
      
      return {
        time: slot.time,
        crowdLevel: Math.min(1, crowdLevel),
        category: this.getCrowdCategory(crowdLevel),
        recommendation: this.getTimeSlotRecommendation(crowdLevel)
      };
    });
  }

  getTimeSlotRecommendation(crowdLevel) {
    if (crowdLevel < 0.3) return 'Excellent time to visit';
    if (crowdLevel < 0.5) return 'Good time to visit';
    if (crowdLevel < 0.7) return 'Moderate crowds expected';
    if (crowdLevel < 0.9) return 'Busy period, expect crowds';
    return 'Very crowded, consider alternative time';
  }

  generateAttractionRecommendations(overallCrowd, timeSlots) {
    const recommendations = [];
    
    // Find best time slots
    const bestSlots = timeSlots
      .filter(slot => slot.crowdLevel < 0.5)
      .sort((a, b) => a.crowdLevel - b.crowdLevel);
    
    if (bestSlots.length > 0) {
      recommendations.push({
        type: 'optimal_time',
        action: `Best time to visit: ${bestSlots[0].time}`,
        reason: `Lowest crowd levels expected (${bestSlots[0].category})`,
        priority: 'high'
      });
    }
    
    // High crowd warnings
    if (overallCrowd.level > 0.7) {
      recommendations.push({
        type: 'crowd_warning',
        action: 'Expect large crowds, consider visiting early or late',
        reason: `High crowd levels predicted (${overallCrowd.category})`,
        priority: 'medium'
      });
    }
    
    return recommendations;
  }

  calculateDayOverallCrowd(attractions) {
    if (attractions.length === 0) return { level: 0, category: 'No Data' };
    
    const totalCrowd = attractions.reduce((sum, attr) => sum + attr.overallCrowdLevel.level, 0);
    const averageCrowd = totalCrowd / attractions.length;
    
    return {
      level: averageCrowd,
      category: this.getCrowdCategory(averageCrowd)
    };
  }

  generateCrowdStrategies(predictions) {
    const strategies = [];
    
    // Analyze overall patterns
    const highCrowdDays = predictions.filter(p => p.overallCrowdLevel.level > 0.7);
    const lowCrowdDays = predictions.filter(p => p.overallCrowdLevel.level < 0.4);
    
    // High crowd day strategies
    if (highCrowdDays.length > 0) {
      strategies.push({
        type: 'high_crowd_strategy',
        action: 'Visit popular attractions early morning or late evening',
        reason: `${highCrowdDays.length} day(s) with high crowds expected`,
        priority: 'high',
        affectedDays: highCrowdDays.map(d => d.date)
      });
    }
    
    // Low crowd day strategies
    if (lowCrowdDays.length > 0) {
      strategies.push({
        type: 'low_crowd_opportunity',
        action: 'Plan major attractions for low-crowd days',
        reason: `${lowCrowdDays.length} day(s) with minimal crowds expected`,
        priority: 'medium',
        recommendedDays: lowCrowdDays.map(d => d.date)
      });
    }
    
    // General strategies
    strategies.push({
      type: 'general_strategy',
      action: 'Book tickets in advance for popular attractions',
      reason: 'Advance booking helps skip lines and guarantee entry',
      priority: 'medium'
    });
    
    strategies.push({
      type: 'timing_strategy',
      action: 'Consider visiting during lunch hours (12-2 PM) for shorter lines',
      reason: 'Many tourists take lunch breaks during this time',
      priority: 'low'
    });
    
    return strategies;
  }

  findOptimalVisitTimes(predictions) {
    const optimalTimes = [];
    
    predictions.forEach(day => {
      // Find the best time slot for each day
      const bestSlot = day.attractions
        .flatMap(attr => attr.timeSlots)
        .reduce((best, current) => 
          current.crowdLevel < best.crowdLevel ? current : best
        );
      
      if (bestSlot.crowdLevel < 0.5) {
        optimalTimes.push({
          date: day.date,
          dayOfWeek: day.dayOfWeek,
          time: bestSlot.time,
          crowdLevel: bestSlot.crowdLevel,
          category: bestSlot.category,
          recommendation: bestSlot.recommendation
        });
      }
    });
    
    // Sort by crowd level (lowest first)
    optimalTimes.sort((a, b) => a.crowdLevel - b.crowdLevel);
    
    return optimalTimes.slice(0, 5); // Return top 5 optimal times
  }

  generateCrowdSummary(predictions) {
    if (predictions.length === 0) {
      return 'No crowd predictions available';
    }
    
    const avgCrowd = predictions.reduce((sum, p) => sum + p.overallCrowdLevel.level, 0) / predictions.length;
    const highCrowdDays = predictions.filter(p => p.overallCrowdLevel.level > 0.7).length;
    const lowCrowdDays = predictions.filter(p => p.overallCrowdLevel.level < 0.4).length;
    
    return `Average crowd level: ${this.getCrowdCategory(avgCrowd)} | ${highCrowdDays} high-crowd days | ${lowCrowdDays} low-crowd days`;
  }

  getMockCrowdData(destination, startDate, endDate) {
    console.log('👥 CrowdPredictionTool: Using mock crowd data');
    
    const mockAttractions = this.getMockAttractions(destination);
    const mockPredictions = this.predictCrowdLevels(mockAttractions, startDate, endDate);
    const strategies = this.generateCrowdStrategies(mockPredictions);
    const optimalTimes = this.findOptimalVisitTimes(mockPredictions);
    
    return {
      destination,
      attractions: mockAttractions,
      predictions: mockPredictions,
      strategies,
      optimalTimes,
      summary: this.generateCrowdSummary(mockPredictions),
      mock: true
    };
  }
}

module.exports = CrowdPredictionTool;
