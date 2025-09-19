const BaseTool = require('./BaseTool');

class EventsTool extends BaseTool {
  constructor() {
    super('events', process.env.EVENTS_API_KEY);
    this.baseUrl = 'https://app.ticketmaster.com/discovery/v2';
  }

  async implement({ destination, startDate, endDate, interests = [] }) {
    this.validateRequiredParams({ destination, startDate, endDate }, ['destination', 'startDate', 'endDate']);

    console.log(`🎪 EventsTool: Discovering events for ${destination} from ${startDate} to ${endDate}`);

    try {
      // Get coordinates for the destination first
      const coordinates = await this.getDestinationCoordinates(destination);
      
      // Search for events in the area
      const events = await this.searchEvents(coordinates, startDate, endDate);
      
      // Filter events based on user interests
      const relevantEvents = this.filterByInterests(events, interests);
      
      // Prioritize events based on relevance and quality
      const prioritizedEvents = this.prioritizeEvents(relevantEvents);
      
      // Generate insights about the events
      const insights = this.generateEventInsights(prioritizedEvents);
      
      // Generate autonomous recommendations
      const recommendations = this.generateEventRecommendations(prioritizedEvents, insights);
      
      return {
        destination,
        coordinates,
        events: prioritizedEvents,
        insights,
        recommendations,
        summary: this.generateEventSummary(prioritizedEvents, insights)
      };

    } catch (error) {
      console.error('❌ EventsTool: Implementation failed:', error.message);
      
      // If API fails, provide mock data for demonstration
      return this.getMockEventData(destination, startDate, endDate, interests);
    }
  }

  async getDestinationCoordinates(destination) {
    try {
      // Use a geocoding service to get coordinates
      // For now, we'll simulate this or use a simple approach
      const axios = require('axios');
      const url = `https://nominatim.openstreetmap.org/search`;
      const params = {
        q: destination,
        format: 'json',
        limit: 1
      };

      const response = await axios.get(url, { params, timeout: 5000 });
      
      if (response.data && response.data.length > 0) {
        const result = response.data[0];
        return {
          lat: parseFloat(result.lat),
          lon: parseFloat(result.lon),
          display_name: result.display_name
        };
      }

      throw new Error(`Could not find coordinates for ${destination}`);

    } catch (error) {
      console.warn('⚠️ EventsTool: Geocoding failed, using default coordinates');
      // Return default coordinates for major cities or estimated location
      return this.getEstimatedCoordinates(destination);
    }
  }

  getEstimatedCoordinates(destination) {
    // Simple coordinate estimation for major destinations
    const cityCoordinates = {
      'paris': { lat: 48.8566, lon: 2.3522 },
      'london': { lat: 51.5074, lon: -0.1278 },
      'tokyo': { lat: 35.6762, lon: 139.6503 },
      'new york': { lat: 40.7128, lon: -74.0060 },
      'bali': { lat: -8.3405, lon: 115.0920 },
      'rome': { lat: 41.9028, lon: 12.4964 },
      'barcelona': { lat: 41.3851, lon: 2.1734 },
      'dubai': { lat: 25.2048, lon: 55.2708 },
      'singapore': { lat: 1.3521, lon: 103.8198 },
      'sydney': { lat: -33.8688, lon: 151.2093 }
    };

    const normalizedName = destination.toLowerCase().trim();
    
    // Check for exact matches
    if (cityCoordinates[normalizedName]) {
      return {
        ...cityCoordinates[normalizedName],
        display_name: destination
      };
    }

    // Check for partial matches
    for (const [city, coords] of Object.entries(cityCoordinates)) {
      if (normalizedName.includes(city)) {
        return {
          ...coords,
          display_name: destination
        };
      }
    }

    // Default to a central location if no match found
    return {
      lat: 40.7128, // New York as default
      lon: -74.0060,
      display_name: destination
    };
  }

  async searchEvents(coordinates, startDate, endDate) {
    try {
      if (!this.apiKey) {
        console.log('🎪 EventsTool: No API key provided, using mock data');
        return this.getMockEventsData(coordinates, startDate, endDate);
      }

      const url = `${this.baseUrl}/events.json`;
      const params = {
        apikey: this.apiKey,
        latlong: `${coordinates.lat},${coordinates.lon}`,
        startDateTime: `${startDate}T00:00:00Z`,
        endDateTime: `${endDate}T23:59:59Z`,
        radius: '50',
        unit: 'km',
        size: '50',
        sort: 'date,asc'
      };

      const response = await this.makeRequest(url, { params });
      
      if (response._embedded && response._embedded.events) {
        return response._embedded.events.map(event => this.formatEvent(event));
      }

      return [];

    } catch (error) {
      console.warn('⚠️ EventsTool: API call failed, using mock data');
      return this.getMockEventsData(coordinates, startDate, endDate);
    }
  }

  formatEvent(event) {
    return {
      id: event.id,
      name: event.name,
      date: event.dates.start.localDate,
      time: event.dates.start.localTime || 'TBD',
      venue: {
        name: event._embedded.venues[0].name,
        address: this.formatVenueAddress(event._embedded.venues[0])
      },
      genre: event.classifications ? event.classifications[0].segment.name : 'General',
      subGenre: event.classifications ? event.classifications[0].genre.name : 'General',
      price: this.extractPriceInfo(event),
      url: event.url,
      image: event.images ? event.images[0].url : null,
      description: event.description || event.info || 'No description available',
      popularity: event.popularity || 0,
      isFree: !event.priceRanges || event.priceRanges.length === 0
    };
  }

  formatVenueAddress(venue) {
    const parts = [
      venue.address?.line1,
      venue.city?.name,
      venue.state?.stateCode,
      venue.country?.countryCode
    ].filter(Boolean);

    return parts.join(', ');
  }

  extractPriceInfo(event) {
    if (!event.priceRanges || event.priceRanges.length === 0) {
      return { min: 0, max: 0, currency: 'USD' };
    }

    const prices = event.priceRanges.map(range => ({
      min: range.min,
      max: range.max,
      currency: range.currency
    }));

    return {
      min: Math.min(...prices.map(p => p.min)),
      max: Math.max(...prices.map(p => p.max)),
      currency: prices[0].currency
    };
  }

  getMockEventsData(coordinates, startDate, endDate) {
    // Generate realistic mock events data
    const eventTypes = [
      { genre: 'Music', subGenre: 'Rock', events: ['Rock Festival', 'Jazz Night', 'Indie Concert'] },
      { genre: 'Sports', subGenre: 'Football', events: ['Championship Game', 'Local Match', 'Sports Tournament'] },
      { genre: 'Arts', subGenre: 'Theater', events: ['Broadway Show', 'Local Play', 'Art Exhibition'] },
      { genre: 'Food', subGenre: 'Festival', events: ['Food Festival', 'Wine Tasting', 'Cooking Class'] },
      { genre: 'Culture', subGenre: 'Museum', events: ['Special Exhibition', 'Cultural Festival', 'Heritage Tour'] }
    ];

    const events = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    // Generate 1-3 events per day
    for (let i = 0; i < daysDiff; i++) {
      const currentDate = new Date(start);
      currentDate.setDate(start.getDate() + i);
      const dateString = currentDate.toISOString().split('T')[0];
      
      const eventsPerDay = Math.floor(Math.random() * 3) + 1;
      
      for (let j = 0; j < eventsPerDay; j++) {
        const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        const eventName = eventType.events[Math.floor(Math.random() * eventType.events.length)];
        
        events.push({
          id: `mock_${dateString}_${j}`,
          name: `${eventName} - ${coordinates.display_name}`,
          date: dateString,
          time: `${Math.floor(Math.random() * 12) + 10}:00`,
          venue: {
            name: `${coordinates.display_name} Venue`,
            address: `123 Main St, ${coordinates.display_name}`
          },
          genre: eventType.genre,
          subGenre: eventType.subGenre,
          price: {
            min: Math.random() > 0.5 ? 0 : Math.floor(Math.random() * 100) + 10,
            max: Math.random() > 0.5 ? 0 : Math.floor(Math.random() * 200) + 50,
            currency: 'USD'
          },
          url: `https://example.com/event/${dateString}_${j}`,
          image: null,
          description: `Exciting ${eventName.toLowerCase()} happening in ${coordinates.display_name}. Join us for this amazing event!`,
          popularity: Math.random(),
          isFree: Math.random() > 0.7
        });
      }
    }

    return events;
  }

  filterByInterests(events, interests) {
    if (!interests || interests.length === 0) {
      return events;
    }

    const interestKeywords = {
      'History': ['museum', 'heritage', 'historical', 'culture', 'tour'],
      'Nature': ['outdoor', 'park', 'garden', 'wildlife', 'nature'],
      'Food': ['food', 'wine', 'cooking', 'restaurant', 'tasting', 'festival'],
      'Art': ['art', 'exhibition', 'gallery', 'painting', 'sculpture'],
      'Adventure': ['sports', 'extreme', 'outdoor', 'adventure', 'activity'],
      'Relaxation': ['spa', 'wellness', 'meditation', 'yoga', 'relax'],
      'Nightlife': ['music', 'concert', 'party', 'night', 'club', 'bar'],
      'Shopping': ['market', 'shopping', 'festival', 'fair', 'sale']
    };

    return events.filter(event => {
      const eventText = `${event.name} ${event.description} ${event.genre} ${event.subGenre}`.toLowerCase();
      
      return interests.some(interest => {
        const keywords = interestKeywords[interest] || [interest.toLowerCase()];
        return keywords.some(keyword => eventText.includes(keyword));
      });
    });
  }

  prioritizeEvents(events) {
    return events
      .map(event => ({
        ...event,
        priorityScore: this.calculateEventPriority(event)
      }))
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }

  calculateEventPriority(event) {
    let score = 0;

    // Higher score for free events
    if (event.isFree) score += 20;

    // Higher score for popular events
    score += event.popularity * 30;

    // Higher score for events with descriptions
    if (event.description && event.description.length > 50) score += 10;

    // Higher score for events with images
    if (event.image) score += 10;

    // Higher score for certain genres
    const highValueGenres = ['Music', 'Arts', 'Culture', 'Food'];
    if (highValueGenres.includes(event.genre)) score += 15;

    // Lower score for very expensive events
    if (event.price.max > 200) score -= 10;

    return score;
  }

  generateEventInsights(events) {
    if (events.length === 0) {
      return {
        eventDensity: 0,
        priceTrends: { average: 0, min: 0, max: 0 },
        popularityScore: 0,
        genreDistribution: {},
        timingConflicts: []
      };
    }

    const prices = events.map(e => (e.price.min + e.price.max) / 2);
    const genres = {};
    
    events.forEach(event => {
      genres[event.genre] = (genres[event.genre] || 0) + 1;
    });

    // Check for timing conflicts (events on same day/time)
    const eventsByDate = {};
    events.forEach(event => {
      if (!eventsByDate[event.date]) {
        eventsByDate[event.date] = [];
      }
      eventsByDate[event.date].push(event);
    });

    const conflicts = Object.entries(eventsByDate)
      .filter(([date, dayEvents]) => dayEvents.length > 2)
      .map(([date, dayEvents]) => ({
        date,
        eventCount: dayEvents.length,
        severity: dayEvents.length > 3 ? 'high' : 'medium'
      }));

    return {
      eventDensity: events.length,
      priceTrends: {
        average: prices.reduce((a, b) => a + b, 0) / prices.length,
        min: Math.min(...prices),
        max: Math.max(...prices)
      },
      popularityScore: events.reduce((sum, e) => sum + e.popularity, 0) / events.length,
      genreDistribution: genres,
      timingConflicts: conflicts
    };
  }

  generateEventRecommendations(events, insights) {
    const recommendations = [];

    // High event density recommendation
    if (insights.eventDensity > 10) {
      recommendations.push({
        type: 'event_overload',
        action: 'Prioritize must-see events and book tickets in advance',
        reason: `High event density (${insights.eventDensity} events) may require advance planning`,
        priority: 'high'
      });
    }

    // Free events recommendation
    const freeEvents = events.filter(e => e.isFree);
    if (freeEvents.length > 0) {
      recommendations.push({
        type: 'budget_opportunity',
        action: `Take advantage of ${freeEvents.length} free events`,
        reason: 'Free events provide great value and cultural experiences',
        priority: 'medium'
      });
    }

    // Genre-based recommendations
    const topGenre = Object.entries(insights.genreDistribution)
      .sort(([,a], [,b]) => b - a)[0];
    
    if (topGenre) {
      recommendations.push({
        type: 'genre_focus',
        action: `Consider focusing on ${topGenre[0]} events`,
        reason: `${topGenre[0]} is well-represented with ${topGenre[1]} events`,
        priority: 'low'
      });
    }

    // Timing conflict recommendations
    if (insights.timingConflicts.length > 0) {
      recommendations.push({
        type: 'scheduling_conflict',
        action: 'Plan carefully around dates with multiple events',
        reason: `${insights.timingConflicts.length} date(s) have scheduling conflicts`,
        priority: 'medium',
        conflictDates: insights.timingConflicts.map(c => c.date)
      });
    }

    // Budget planning recommendation
    if (insights.priceTrends.average > 50) {
      recommendations.push({
        type: 'budget_planning',
        action: 'Budget for event tickets (average cost: $' + Math.round(insights.priceTrends.average) + ')',
        reason: 'Events may require significant budget allocation',
        priority: 'medium'
      });
    }

    return recommendations;
  }

  generateEventSummary(events, insights) {
    if (events.length === 0) {
      return 'No events found for the specified dates and location';
    }

    const freeEvents = events.filter(e => e.isFree).length;
    const topGenre = Object.entries(insights.genreDistribution)
      .sort(([,a], [,b]) => b - a)[0];

    return `${events.length} events found | ${freeEvents} free events | Top category: ${topGenre ? topGenre[0] : 'Various'} | Average price: $${Math.round(insights.priceTrends.average)}`;
  }

  getMockEventData(destination, startDate, endDate, interests) {
    console.log('🎪 EventsTool: Using mock event data');
    
    const mockEvents = this.getMockEventsData(
      this.getEstimatedCoordinates(destination),
      startDate,
      endDate
    );

    const filteredEvents = this.filterByInterests(mockEvents, interests);
    const prioritizedEvents = this.prioritizeEvents(filteredEvents);
    const insights = this.generateEventInsights(prioritizedEvents);
    const recommendations = this.generateEventRecommendations(prioritizedEvents, insights);

    return {
      destination,
      coordinates: this.getEstimatedCoordinates(destination),
      events: prioritizedEvents,
      insights,
      recommendations,
      summary: this.generateEventSummary(prioritizedEvents, insights),
      mock: true
    };
  }
}

module.exports = EventsTool;
