const BaseTool = require('./BaseTool');

class PlacesTool extends BaseTool {
  constructor() {
    super('places', process.env.GOOGLE_PLACES_API_KEY);
    this.baseUrl = 'https://maps.googleapis.com/maps/api/place';
  }

  async implement({ destination, placesToVisit = [] }) {
    console.log(`📍 PlacesTool: Analyzing places for ${destination}`);

    try {
      // Get general destination information
      const destinationInfo = await this.getDestinationInfo(destination);
      
      // Get details about specific places if requested
      const placesDetails = await this.getPlacesDetails(placesToVisit);
      
      // Get nearby attractions and points of interest
      const nearbyAttractions = await this.getNearbyAttractions(destination);
      
      return {
        destination,
        destinationInfo,
        placesDetails,
        nearbyAttractions,
        summary: this.generatePlacesSummary(destinationInfo, nearbyAttractions)
      };

    } catch (error) {
      console.error('❌ PlacesTool: Implementation failed:', error.message);
      
      // If API fails, provide mock data for demonstration
      return this.getMockPlacesData(destination, placesToVisit);
    }
  }

  async getDestinationInfo(destination) {
    try {
      if (!this.apiKey) {
        console.log('📍 PlacesTool: No API key provided, using mock data');
        return this.getMockDestinationInfo(destination);
      }

      // Get place details for the destination
      const url = `${this.baseUrl}/textsearch/json`;
      const params = {
        query: destination,
        key: this.apiKey,
        fields: 'name,formatted_address,geometry,place_id,rating,types,photo'
      };

      const response = await this.makeRequest(url, { params });
      
      if (response.results && response.results.length > 0) {
        const place = response.results[0];
        return {
          name: place.name,
          formattedAddress: place.formatted_address,
          location: place.geometry.location,
          placeId: place.place_id,
          rating: place.rating || 0,
          types: place.types || [],
          photos: place.photos || []
        };
      }

      return this.getMockDestinationInfo(destination);

    } catch (error) {
      console.warn('⚠️ PlacesTool: API call failed, using mock data');
      return this.getMockDestinationInfo(destination);
    }
  }

  async getPlacesDetails(placesToVisit) {
    if (!placesToVisit || placesToVisit.length === 0) {
      return [];
    }

    try {
      if (!this.apiKey) {
        console.log('📍 PlacesTool: No API key provided, using mock data');
        return this.getMockPlacesDetails(placesToVisit);
      }

      const placesDetails = [];

      for (const placeName of placesToVisit) {
        try {
          // Search for the place
          const searchUrl = `${this.baseUrl}/textsearch/json`;
          const searchParams = {
            query: `${placeName} in ${this.destination || ''}`,
            key: this.apiKey,
            fields: 'name,formatted_address,geometry,place_id,rating,types,photo'
          };

          const searchResponse = await this.makeRequest(searchUrl, { params: searchParams });
          
          if (searchResponse.results && searchResponse.results.length > 0) {
            const place = searchResponse.results[0];
            
            // Get detailed information
            const detailsUrl = `${this.baseUrl}/details/json`;
            const detailsParams = {
              place_id: place.place_id,
              key: this.apiKey,
              fields: 'name,formatted_address,geometry,place_id,rating,reviews,types,photo,opening_hours,website,price_level'
            };

            const detailsResponse = await this.makeRequest(detailsUrl, { params: detailsParams });
            
            if (detailsResponse.result) {
              placesDetails.push({
                name: detailsResponse.result.name,
                formattedAddress: detailsResponse.result.formatted_address,
                location: detailsResponse.result.geometry.location,
                placeId: detailsResponse.result.place_id,
                rating: detailsResponse.result.rating || 0,
                reviews: detailsResponse.result.reviews || [],
                types: detailsResponse.result.types || [],
                photos: detailsResponse.result.photos || [],
                openingHours: detailsResponse.result.opening_hours || null,
                website: detailsResponse.result.website || null,
                priceLevel: detailsResponse.result.price_level || null
              });
            }
          }
        } catch (error) {
          console.warn(`⚠️ PlacesTool: Failed to get details for ${placeName}:`, error.message);
        }
      }

      return placesDetails;

    } catch (error) {
      console.warn('⚠️ PlacesTool: API call failed, using mock data');
      return this.getMockPlacesDetails(placesToVisit);
    }
  }

  async getNearbyAttractions(destination) {
    try {
      if (!this.apiKey) {
        console.log('📍 PlacesTool: No API key provided, using mock data');
        return this.getMockNearbyAttractions(destination);
      }

      // First get destination coordinates
      const destInfo = await this.getDestinationInfo(destination);
      
      // Find nearby attractions
      const url = `${this.baseUrl}/nearbysearch/json`;
      const params = {
        location: `${destInfo.location.lat},${destInfo.location.lng}`,
        radius: 10000, // 10km radius
        type: 'tourist_attraction',
        key: this.apiKey,
        rankby: 'prominence'
      };

      const response = await this.makeRequest(url, { params });
      
      if (response.results && response.results.length > 0) {
        return response.results.slice(0, 15).map(place => ({
          name: place.name,
          vicinity: place.vicinity,
          location: place.geometry.location,
          rating: place.rating || 0,
          types: place.types || [],
          placeId: place.place_id
        }));
      }

      return this.getMockNearbyAttractions(destination);

    } catch (error) {
      console.warn('⚠️ PlacesTool: API call failed, using mock data');
      return this.getMockNearbyAttractions(destination);
    }
  }

  generatePlacesSummary(destinationInfo, nearbyAttractions) {
    if (!destinationInfo) {
      return 'No destination information available';
    }

    const attractionCount = nearbyAttractions.length;
    const avgRating = attractionCount > 0 ? 
      (nearbyAttractions.reduce((sum, attr) => sum + (attr.rating || 0), 0) / attractionCount).toFixed(1) : 
      'N/A';

    return `${destinationInfo.name} | ${attractionCount} nearby attractions | Average rating: ${avgRating}`;
  }

  getMockDestinationInfo(destination) {
    return {
      name: destination,
      formattedAddress: `${destination}, Example Country`,
      location: { lat: 40.7128, lng: -74.0060 },
      placeId: 'mock_place_id',
      rating: 4.5,
      types: ['locality', 'political'],
      photos: []
    };
  }

  getMockPlacesDetails(placesToVisit) {
    return placesToVisit.map((placeName, index) => ({
      name: placeName,
      formattedAddress: `${placeName}, ${this.destination || 'Destination'}`,
      location: { lat: 40.7128 + (index * 0.01), lng: -74.0060 + (index * 0.01) },
      placeId: `mock_place_id_${index}`,
      rating: 4.0 + (Math.random() * 0.9),
      reviews: [
        {
          author_name: 'Mock Reviewer',
          rating: 4,
          text: 'Great place to visit!'
        }
      ],
      types: ['tourist_attraction'],
      photos: [],
      openingHours: {
        weekday_text: [
          'Monday: 9:00 AM – 6:00 PM',
          'Tuesday: 9:00 AM – 6:00 PM',
          'Wednesday: 9:00 AM – 6:00 PM',
          'Thursday: 9:00 AM – 6:00 PM',
          'Friday: 9:00 AM – 6:00 PM',
          'Saturday: 9:00 AM – 7:00 PM',
          'Sunday: 9:00 AM – 7:00 PM'
        ]
      },
      website: `https://example.com/${placeName.toLowerCase().replace(/\s+/g, '-')}`,
      priceLevel: Math.floor(Math.random() * 3) + 1
    }));
  }

  getMockNearbyAttractions(destination) {
    const mockAttractions = [
      { name: `${destination} Museum`, vicinity: destination, rating: 4.5 },
      { name: `${destination} Park`, vicinity: destination, rating: 4.3 },
      { name: `${destination} Historic District`, vicinity: destination, rating: 4.6 },
      { name: `${destination} Beach`, vicinity: destination, rating: 4.4 },
      { name: `${destination} Shopping Center`, vicinity: destination, rating: 4.1 },
      { name: `${destination} Cathedral`, vicinity: destination, rating: 4.7 },
      { name: `${destination} Market`, vicinity: destination, rating: 4.2 },
      { name: `${destination} Gardens`, vicinity: destination, rating: 4.5 }
    ];

    return mockAttractions.map((attraction, index) => ({
      ...attraction,
      location: { lat: 40.7128 + (index * 0.005), lng: -74.0060 + (index * 0.005) },
      types: ['tourist_attraction'],
      placeId: `mock_attraction_id_${index}`
    }));
  }

  getMockPlacesData(destination, placesToVisit) {
    console.log('📍 PlacesTool: Using mock places data');
    
    const destinationInfo = this.getMockDestinationInfo(destination);
    const placesDetails = this.getMockPlacesDetails(placesToVisit);
    const nearbyAttractions = this.getMockNearbyAttractions(destination);
    
    return {
      destination,
      destinationInfo,
      placesDetails,
      nearbyAttractions,
      summary: this.generatePlacesSummary(destinationInfo, nearbyAttractions),
      mock: true
    };
  }
}

module.exports = PlacesTool;
