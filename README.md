# AI Trip Planner

An intelligent trip planning application that helps users create personalized travel itineraries using Google's Gemini AI. The application generates custom travel plans based on user preferences and destination information.

## Features

- **AI-Powered Trip Planning**: Generate personalized travel itineraries using Google's Gemini AI
- **Smart Itinerary Generation**: Get detailed day-by-day plans with:
  - Morning, lunch, afternoon, and evening activities
  - Restaurant recommendations with food preference options
  - Hotel suggestions with photos and ratings
  - Place details with images, reviews, and contact information
  - Local tips and insights
- **Destination Search**: Search and select from a wide range of destinations worldwide using Google Places API
- **Custom Trip Planning**: Create personalized trips based on:
  - Destination preferences with autocomplete suggestions
  - Trip duration and travel dates
  - Budget considerations (budget-friendly, mid-range, luxury)
  - Travel style preferences (fast-paced, relaxed, family-friendly)
  - Food preferences (veg, non-veg, vegan)
  - Specific places to visit
- **Predefined Trips**: Quick-start with curated trips to Paris, Tokyo, and Bali
- **User Authentication**: Google OAuth integration for saving and managing trips
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

### Frontend

- React.js
- Material-UI
- Axios for API calls
- React Router for navigation
- Framer Motion for animations

### Backend

- Node.js
- Express.js
- Google Gemini API integration
- Google Places API for destination data
- Joi for request validation

## Project Structure

```
ai-trip-planner/
├── frontend/                 # React frontend application
│   ├── public/              # Static files
│   └── src/
│       ├── components/      # Reusable UI components
│       ├── config/         # API configuration
│       ├── pages/          # Page components
│       └── App.js          # Main app component

├── backend/                 # Node.js backend server
│   ├── src/
│       ├── index.js        # Server entry point
│       └── routes/         # API routes
│           └── tripPlanner.js # Trip planning endpoints

└── README.md               # Project documentation
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- Google Gemini API key
- Google Places API key

### Installation

1. Clone the repository:

```bash
git clone https://github.com/yourusername/ai-trip-planner.git
cd ai-trip-planner
```

2. Install project dependencies:

```bash
npm install
```

3. Install backend dependencies:

```bash
cd backend
npm install
```

4. Install frontend dependencies:

```bash
cd ../frontend
npm install
```

5. Create a `.env` file in the backend directory with your API keys:

```
GEMINI_API_KEY=your_gemini_api_key_here
GOOGLE_PLACES_API_KEY=your_google_places_api_key_here
PORT=3001
NODE_ENV=development
```

6. (Optional) For production deployment, create a `.env` file in the frontend directory:

```
REACT_APP_API_URL=https://your-production-api.com
```

### Running the Application

1. Start the backend server:

```bash
cd backend
npm start
```

2. Start the frontend development server:

```bash
cd frontend
npm start
```

The application will be available at `http://localhost:3000`

## Usage

1. **Plan a New Trip**

   - Enter your desired destination
   - Specify your trip duration
   - Select your budget range
   - Choose your travel style preferences
   - Click "Generate Itinerary" to create your personalized trip plan

2. **View Your Itinerary**

   - Browse through day-by-day activities
   - View restaurant and hotel recommendations
   - Check transportation options
   - Read local tips and insights

3. **Customize Your Trip**
   - Modify activities as needed
   - Adjust restaurant preferences
   - Change accommodation options

## API Configuration

This application uses two main APIs:

1. **Google Gemini API**: Used for generating personalized travel itineraries based on user preferences.

   - Get your API key from the Google AI Studio
   - Add it to the `.env` file as `GEMINI_API_KEY`

2. **Google Places API**: Used for destination search and location data.
   - Enable the Places API in your Google Cloud Console
   - Add it to the `.env` file as `GOOGLE_PLACES_API_KEY`

## Troubleshooting

### Common Issues

1. **Frontend won't start**: If you see an error about 'react-scripts' not being recognized, make sure you've installed the frontend dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. **Backend won't start**: If the backend fails to start, check that your API keys are correctly configured in the `.env` file.

3. **API errors**: If you encounter API-related errors, verify that your API keys are valid and have the necessary permissions.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Google for providing the Gemini AI capabilities
- Google Places API for destination data
- Material-UI for the component library
- All contributors who have helped shape this project
