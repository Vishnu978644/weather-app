import React, { useState, useEffect } from "react";
import { Search, Loader } from "lucide-react";

// WeatherDetails component to display the weather information.
const WeatherDetails = ({ icon, temp, city, country, lat, lon, humidity, wind }) => {
  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-10 mt-12 w-full max-w-2xl mx-auto shadow-2xl border border-white/30 animate-fadeIn">
      {/* Weather Icon and Temperature */}
      <div className="flex flex-col items-center">
        <span className="text-8xl">{icon}</span>
        <h1 className="text-8xl md:text-9xl font-extrabold text-white drop-shadow-lg mt-6">{temp}°C</h1>
        <h2 className="text-4xl md:text-5xl mt-3 text-white drop-shadow-md font-semibold text-center">{city}, {country}</h2>
      </div>

      {/* Latitude and Longitude */}
      <div className="flex flex-col sm:flex-row justify-around mt-10 text-white text-xl font-semibold border-t border-b border-white/30 py-6">
        <div className="flex flex-col items-center gap-2 mb-4 sm:mb-0">
          <span className="text-3xl">🧭</span>
          <p className="flex flex-col items-center">
            <span className="text-sm font-normal text-white/80">Latitude</span>
            {lat}
          </p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <span className="text-3xl">🌍</span>
          <p className="flex flex-col items-center">
            <span className="text-sm font-normal text-white/80">Longitude</span>
            {lon}
          </p>
        </div>
      </div>

      {/* Humidity and Wind Speed */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mt-10">
        <div className="flex items-center justify-center gap-4 bg-white/20 p-6 rounded-3xl shadow-md transition-transform duration-300 hover:scale-105">
          <span className="text-5xl">💧</span>
          <div className="flex flex-col items-start">
            <p className="text-3xl font-bold text-white">{humidity}%</p>
            <p className="text-base text-white/80">Humidity</p>
          </div>
        </div>
        <div className="flex items-center justify-center gap-4 bg-white/20 p-6 rounded-3xl shadow-md transition-transform duration-300 hover:scale-105">
          <span className="text-5xl">🌬️</span>
          <div className="flex flex-col items-start">
            <p className="text-3xl font-bold text-white">{wind} km/h</p>
            <p className="text-base text-white/80">Wind Speed</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App component
const App = () => {
  // Hardcoded API key for OpenWeatherMap
  const api_key = "e8601c923c0350e5fc628b9180529ec1";

  // State variables for the app's data
  const [text, setText] = useState("New York");
  const [temp, setTemp] = useState(null);
  const [city, setCity] = useState("New York");
  const [country, setCountry] = useState("US");
  const [lat, setLat] = useState(0);
  const [lon, setLon] = useState(0);
  const [humidity, setHumidity] = useState(0);
  const [wind, setWind] = useState(0);
  const [icon, setIcon] = useState("☀️");
  const [cityNotFound, setCityNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [weatherCondition, setWeatherCondition] = useState("Clear");

  // Map weather conditions to Emojis and dynamic backgrounds
  const weatherIconMap = {
    Clear: "☀️",
    Clouds: "☁️",
    Drizzle: "🌧️",
    Rain: "☔",
    Snow: "❄️",
    Mist: "🌫️",
    Smoke: "🌫️",
    Haze: "🌫️",
    Dust: "💨",
    Fog: "🌫️",
    Sand: "🏜️",
    Ash: "🌋",
    Squall: "🌬️",
    Tornado: "🌪️",
    Thunderstorm: "⛈️",
  };

  const weatherGradients = {
    Clear: "bg-gradient-to-br from-yellow-300 to-amber-600",
    Clouds: "bg-gradient-to-br from-slate-500 to-gray-800",
    Drizzle: "bg-gradient-to-br from-blue-300 to-indigo-600",
    Rain: "bg-gradient-to-br from-blue-700 to-indigo-900",
    Snow: "bg-gradient-to-br from-cyan-100 to-sky-300",
    Mist: "bg-gradient-to-br from-slate-400 to-gray-600",
    Smoke: "bg-gradient-to-br from-gray-500 to-gray-700",
    Haze: "bg-gradient-to-br from-gray-300 to-gray-500",
    Dust: "bg-gradient-to-br from-amber-800 to-yellow-900",
    Fog: "bg-gradient-to-br from-gray-500 to-gray-700",
    Sand: "bg-gradient-to-br from-yellow-800 to-orange-900",
    Ash: "bg-gradient-to-br from-zinc-700 to-black",
    Squall: "bg-gradient-to-br from-cyan-500 to-blue-700",
    Tornado: "bg-gradient-to-br from-gray-900 to-black",
    Thunderstorm: "bg-gradient-to-br from-purple-800 to-slate-900",
    // Default gradient if condition is not mapped
    default: "bg-gradient-to-br from-blue-500 to-purple-800"
  };

  // Function to fetch weather data from the API
  const fetchWeather = async () => {
    setLoading(true);
    setCityNotFound(false);
    setError(null);

    // Exponential backoff retry logic
    let attempts = 0;
    const maxAttempts = 5;
    const initialDelay = 1000;

    while (attempts < maxAttempts) {
      try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${text}&appid=${api_key}&units=metric`;
        const res = await fetch(url);
        const data = await res.json();

        // Handle city not found error
        if (data.cod === "404") {
          setCityNotFound(true);
          setLoading(false);
          return;
        }

        // Update state with fetched data
        setHumidity(data.main.humidity);
        setWind(data.wind.speed);
        setTemp(Math.floor(data.main.temp));
        setCity(data.name);
        setCountry(data.sys.country);
        setLat(data.coord.lat);
        setLon(data.coord.lon);
        
        const mainCondition = data.weather[0].main;
        setIcon(weatherIconMap[mainCondition] || "❓");
        setWeatherCondition(mainCondition in weatherGradients ? mainCondition : "default");
        
        setLoading(false);
        return; // Exit the loop on success
      } catch (err) {
        attempts++;
        if (attempts >= maxAttempts) {
          console.error("Fetch error after multiple retries:", err);
          setError("Failed to fetch weather data. Please try again later.");
          setLoading(false);
        } else {
          const delay = initialDelay * Math.pow(2, attempts - 1);
          console.log(`Retrying fetch... attempt ${attempts}, delaying for ${delay}ms`);
          await new Promise(res => setTimeout(res, delay));
        }
      }
    }
  };

  // Fetch initial weather data for the default city on component mount
  useEffect(() => {
    fetchWeather();
  }, []);

  // Handler for Enter key press in the input field
  const handleKeyDown = (e) => {
    if (e.key === "Enter") fetchWeather();
  };

  return (
    <>
      <style>
        {`
        @keyframes moveMist1 {
          0% { transform: translateX(0); }
          100% { transform: translateX(100%); }
        }
        @keyframes moveMist2 {
          0% { transform: translateX(0); }
          100% { transform: translateX(-100%); }
        }
        .mist-effect::before,
        .mist-effect::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 200%;
          height: 100%;
          background: linear-gradient(
            to right,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.2) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          pointer-events: none;
          z-index: 0;
        }
        .mist-effect::before {
          animation: moveMist1 20s linear infinite;
        }
        .mist-effect::after {
          animation: moveMist2 20s linear infinite;
          animation-delay: 10s; /* Start the second animation halfway through */
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-fast {
          animation: spin 1s linear infinite;
        }
        `}
      </style>
      <div className={`relative min-h-screen overflow-hidden ${weatherGradients[weatherCondition] || weatherGradients.default} flex flex-col items-center p-6 font-inter transition-colors duration-1000 ease-in-out`}>
        {/* The mist effect overlay */}
        <div className="absolute inset-0 z-0 mist-effect"></div>

        <div className="relative z-10 w-full flex flex-col items-center">
          <div className="flex items-center gap-2 w-full max-w-xl">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search for a city"
              className="flex-1 p-4 rounded-full text-black text-3xl focus:outline-none transition-all duration-300 shadow-lg bg-amber-50"
            />
            <button
              onClick={fetchWeather}
              className="bg-white p-4 rounded-full shadow-lg hover:bg-gray-100 transition-transform duration-300 hover:scale-105"
              disabled={loading}
            >
              {loading ? (
                <Loader size={24} className="text-gray-600 animate-spin-fast" />
              ) : (
                <Search size={34} className="text-gray-600" />
              )}
            </button>
          </div>

          {/* Conditional rendering for different states */}
          {loading && <div className="text-white mt-6 text-2xl animate-pulse">Loading weather data...</div>}
          {error && <div className="text-red-300 mt-6 text-2xl">{error}</div>}
          {cityNotFound && <div className="text-red-300 mt-6 text-2xl animate-pulse">City not found! Please check the spelling.</div>}
          
          {!loading && !cityNotFound && !error && temp !== null && (
            <WeatherDetails
              icon={icon}
              temp={temp}
              city={city}
              country={country}
              lat={lat}
              lon={lon}
              humidity={humidity}
              wind={wind}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default App;