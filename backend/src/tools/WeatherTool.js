const BaseTool = require('./BaseTool');

class WeatherTool extends BaseTool {
  constructor() {
    super('weather', process.env.OPENWEATHER_API_KEY);
    this.baseUrl = 'https://api.openweathermap.org/data/2.5';
  }

  async implement({ destination, startDate, endDate }) {
    this.validateRequiredParams({ destination, startDate, endDate }, ['destination', 'startDate', 'endDate']);

    console.log(`🌤️ WeatherTool: Analyzing weather for ${destination} from ${startDate} to ${endDate}`);

    try {
      // Get coordinates for the destination
      const coordinates = await this.getCoordinates(destination);
      
      // Get weather forecast for the date range
      const forecast = await this.getWeatherForecast(coordinates, startDate, endDate);
      
      // Analyze weather impact autonomously
      const analysis = this.analyzeWeatherImpact(forecast);
      
      // Generate autonomous recommendations
      const recommendations = this.generateWeatherRecommendations(analysis);
      
      return {
        destination,
        coordinates,
        forecast,
        analysis,
        recommendations,
        summary: this.generateWeatherSummary(analysis)
      };

    } catch (error) {
      console.error('❌ WeatherTool: Implementation failed:', error.message);
      return {
        error: true,
        message: `Weather analysis failed: ${error.message}`,
        destination
      };
    }
  }

  async getCoordinates(destination) {
    try {
      const url = `${this.baseUrl}/weather`;
      const params = {
        q: destination,
        appid: this.apiKey,
        units: 'metric'
      };

      const response = await this.makeRequest(url, { params });
      
      return {
        lat: response.coord.lat,
        lon: response.coord.lon,
        city: response.name,
        country: response.sys.country
      };

    } catch (error) {
      throw new Error(`Failed to get coordinates for ${destination}: ${error.message}`);
    }
  }

  async getWeatherForecast(coordinates, startDate, endDate) {
    try {
      // For date ranges beyond 5 days, we'd need a different API endpoint
      // For now, we'll use the 5-day forecast endpoint
      const url = `${this.baseUrl}/forecast`;
      const params = {
        lat: coordinates.lat,
        lon: coordinates.lon,
        appid: this.apiKey,
        units: 'metric'
      };

      const response = await this.makeRequest(url, { params });
      
      // Process and filter forecast data for the date range
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      const filteredForecast = response.list.filter(item => {
        const itemDate = new Date(item.dt * 1000);
        return itemDate >= start && itemDate <= end;
      });

      // Group by date
      const forecastByDate = {};
      filteredForecast.forEach(item => {
        const date = new Date(item.dt * 1000).toISOString().split('T')[0];
        if (!forecastByDate[date]) {
          forecastByDate[date] = [];
        }
        forecastByDate[date].push(item);
      });

      return {
        raw: filteredForecast,
        byDate: forecastByDate,
        summary: this.generateForecastSummary(filteredForecast)
      };

    } catch (error) {
      throw new Error(`Failed to get weather forecast: ${error.message}`);
    }
  }

  analyzeWeatherImpact(forecast) {
    const analysis = {
      outdoorActivities: this.assessOutdoorSuitability(forecast),
      indoorBackup: this.needsIndoorBackup(forecast),
      travelConditions: this.assessTravelConditions(forecast),
      clothingRecommendations: this.suggestClothing(forecast),
      overallScore: 0
    };

    // Calculate overall weather score (0-1)
    const scores = [
      analysis.outdoorActivities.score,
      analysis.travelConditions.score,
      1 - (analysis.indoorBackup.needed ? 0.3 : 0) // Penalty if indoor backup needed
    ];
    
    analysis.overallScore = scores.reduce((a, b) => a + b, 0) / scores.length;

    return analysis;
  }

  assessOutdoorSuitability(forecast) {
    if (!forecast.byDate || Object.keys(forecast.byDate).length === 0) {
      return {
        score: 0.5,
        description: 'No weather data available',
        suitable: false
      };
    }

    let totalScore = 0;
    let dayCount = 0;
    const assessments = [];

    Object.entries(forecast.byDate).forEach(([date, dayData]) => {
      const dayScore = this.calculateDayOutdoorScore(dayData);
      totalScore += dayScore.score;
      dayCount++;
      
      assessments.push({
        date,
        score: dayScore.score,
        description: dayScore.description,
        suitable: dayScore.score > 0.6
      });
    });

    const averageScore = dayCount > 0 ? totalScore / dayCount : 0.5;

    return {
      score: averageScore,
      description: this.getOutdoorScoreDescription(averageScore),
      suitable: averageScore > 0.6,
      dailyAssessments: assessments
    };
  }

  calculateDayOutdoorScore(dayData) {
    let score = 1.0;
    const issues = [];

    dayData.forEach(period => {
      const weather = period.weather[0];
      const main = weather.main.toLowerCase();
      const temp = period.main.temp;
      const windSpeed = period.wind?.speed || 0;
      const rain = period.rain?.['3h'] || 0;

      // Penalize bad weather conditions
      if (main === 'rain' || main === 'drizzle') {
        score -= 0.3;
        issues.push('Rain expected');
      }
      if (main === 'snow') {
        score -= 0.4;
        issues.push('Snow expected');
      }
      if (main === 'thunderstorm') {
        score -= 0.6;
        issues.push('Thunderstorms expected');
      }
      if (temp < 5 || temp > 35) {
        score -= 0.2;
        issues.push(`Extreme temperature: ${temp}°C`);
      }
      if (windSpeed > 10) {
        score -= 0.1;
        issues.push(`High winds: ${windSpeed} m/s`);
      }
      if (rain > 5) {
        score -= 0.2;
        issues.push(`Heavy rain: ${rain}mm`);
      }
    });

    return {
      score: Math.max(0, Math.min(1, score)),
      description: issues.length > 0 ? issues.join(', ') : 'Good conditions for outdoor activities',
      issues
    };
  }

  getOutdoorScoreDescription(score) {
    if (score >= 0.8) return 'Excellent conditions for outdoor activities';
    if (score >= 0.6) return 'Good conditions for most outdoor activities';
    if (score >= 0.4) return 'Moderate conditions, some outdoor activities possible';
    if (score >= 0.2) return 'Poor conditions, indoor activities recommended';
    return 'Very poor conditions, avoid outdoor activities';
  }

  needsIndoorBackup(forecast) {
    if (!forecast.byDate) return { needed: false, reason: 'No weather data' };

    const poorWeatherDays = Object.entries(forecast.byDate).filter(([date, dayData]) => {
      const dayScore = this.calculateDayOutdoorScore(dayData);
      return dayScore.score < 0.4;
    });

    return {
      needed: poorWeatherDays.length > 0,
      reason: poorWeatherDays.length > 0 ? 
        `${poorWeatherDays.length} day(s) with poor weather expected` : 
        'Weather looks good for outdoor activities',
      poorWeatherDays: poorWeatherDays.map(([date]) => date)
    };
  }

  assessTravelConditions(forecast) {
    if (!forecast.byDate) {
      return {
        score: 0.5,
        description: 'No weather data available',
        suitable: true
      };
    }

    let totalScore = 0;
    let dayCount = 0;
    const issues = [];

    Object.entries(forecast.byDate).forEach(([date, dayData]) => {
      dayData.forEach(period => {
        let dayScore = 1.0;
        
        const weather = period.weather[0];
        const main = weather.main.toLowerCase();
        const windSpeed = period.wind?.speed || 0;
        const visibility = period.visibility || 10000;

        if (main === 'snow' || main === 'blizzard') {
          dayScore -= 0.5;
          issues.push(`Snow on ${date}`);
        }
        if (main === 'fog' && visibility < 1000) {
          dayScore -= 0.3;
          issues.push(`Poor visibility on ${date}`);
        }
        if (windSpeed > 15) {
          dayScore -= 0.2;
          issues.push(`Strong winds on ${date}`);
        }
        if (main === 'thunderstorm') {
          dayScore -= 0.6;
          issues.push(`Thunderstorms on ${date}`);
        }

        totalScore += dayScore;
        dayCount++;
      });
    });

    const averageScore = dayCount > 0 ? totalScore / dayCount : 0.5;

    return {
      score: averageScore,
      description: issues.length > 0 ? issues.join('; ') : 'Good travel conditions expected',
      suitable: averageScore > 0.6,
      issues
    };
  }

  suggestClothing(forecast) {
    if (!forecast.byDate) return { recommendations: ['No weather data available'] };

    const recommendations = new Set();

    Object.entries(forecast.byDate).forEach(([date, dayData]) => {
      dayData.forEach(period => {
        const temp = period.main.temp;
        const weather = period.weather[0];
        const main = weather.main.toLowerCase();

        // Temperature-based recommendations
        if (temp < 0) recommendations.add('Heavy winter coat, gloves, hat, scarf');
        else if (temp < 10) recommendations.add('Warm jacket, layers');
        else if (temp < 20) recommendations.add('Light jacket or sweater');
        else if (temp < 30) recommendations.add('Light clothing, t-shirt');
        else recommendations.add('Very light clothing, sun protection');

        // Weather-based recommendations
        if (main === 'rain' || main === 'drizzle') recommendations.add('Waterproof jacket or umbrella');
        if (main === 'snow') recommendations.add('Waterproof boots, warm layers');
        if (main === 'thunderstorm') recommendations.add('Stay indoors, avoid metal objects');
        if (main === 'fog') recommendations.add('Reflective clothing for visibility');
      });
    });

    return {
      recommendations: Array.from(recommendations),
      summary: this.generateClothingSummary(Array.from(recommendations))
    };
  }

  generateClothingSummary(recommendations) {
    if (recommendations.length === 0) return 'No specific clothing recommendations';
    
    const hasColdWeather = recommendations.some(r => r.includes('coat') || r.includes('jacket'));
    const hasWarmWeather = recommendations.some(r => r.includes('light') || r.includes('t-shirt'));
    const hasRainGear = recommendations.some(r => r.includes('waterproof') || r.includes('umbrella'));

    let summary = 'Pack ';
    if (hasColdWeather && hasWarmWeather) summary += 'layers for varying temperatures';
    else if (hasColdWeather) summary += 'warm clothing';
    else if (hasWarmWeather) summary += 'light, breathable clothing';
    
    if (hasRainGear) summary += ' and rain protection';
    
    return summary;
  }

  generateWeatherRecommendations(analysis) {
    const recommendations = [];

    // Weather-based scheduling recommendations
    if (analysis.outdoorActivities.score < 0.4) {
      recommendations.push({
        type: 'schedule_adjustment',
        action: 'Prioritize indoor activities and museums',
        reason: `Poor weather conditions expected (${analysis.outdoorActivities.description})`,
        priority: 'high'
      });
    }

    if (analysis.outdoorActivities.score < 0.6) {
      recommendations.push({
        type: 'flexible_timing',
        action: 'Schedule outdoor activities for midday when weather is typically better',
        reason: 'Moderate weather conditions, timing flexibility recommended',
        priority: 'medium'
      });
    }

    // Indoor backup recommendations
    if (analysis.indoorBackup.needed) {
      recommendations.push({
        type: 'contingency_planning',
        action: 'Prepare indoor backup activities for poor weather days',
        reason: analysis.indoorBackup.reason,
        priority: 'high',
        affectedDays: analysis.indoorBackup.poorWeatherDays
      });
    }

    // Travel condition recommendations
    if (analysis.travelConditions.score < 0.6) {
      recommendations.push({
        type: 'travel_advisory',
        action: 'Allow extra travel time and consider alternative transportation',
        reason: `Challenging travel conditions expected: ${analysis.travelConditions.description}`,
        priority: 'medium'
      });
    }

    // Clothing recommendations
    if (analysis.clothingRecommendations.recommendations.length > 0) {
      recommendations.push({
        type: 'preparation',
        action: `Pack appropriate clothing: ${analysis.clothingRecommendations.summary}`,
        reason: 'Weather-specific clothing recommendations for comfort and safety',
        priority: 'low'
      });
    }

    return recommendations;
  }

  generateWeatherSummary(analysis) {
    const parts = [
      `Overall weather score: ${Math.round(analysis.overallScore * 100)}%`,
      `Outdoor activities: ${analysis.outdoorActivities.description}`,
      `Travel conditions: ${analysis.travelConditions.description}`,
      `Indoor backup needed: ${analysis.indoorBackup.needed ? 'Yes' : 'No'}`
    ];

    return parts.join(' | ');
  }

  generateForecastSummary(forecast) {
    if (!forecast.raw || forecast.raw.length === 0) {
      return 'No forecast data available';
    }

    const temps = forecast.raw.map(item => item.main.temp);
    const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
    const minTemp = Math.min(...temps);
    const maxTemp = Math.max(...temps);

    const weatherTypes = {};
    forecast.raw.forEach(item => {
      const main = item.weather[0].main;
      weatherTypes[main] = (weatherTypes[main] || 0) + 1;
    });

    const dominantWeather = Object.entries(weatherTypes)
      .sort(([,a], [,b]) => b - a)[0][0];

    return {
      averageTemp: Math.round(avgTemp),
      temperatureRange: `${Math.round(minTemp)}°C to ${Math.round(maxTemp)}°C`,
      dominantWeather,
      forecastPeriod: `${forecast.raw.length} time periods`
    };
  }
}

module.exports = WeatherTool;
