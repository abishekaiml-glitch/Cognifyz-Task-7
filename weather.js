const express = require("express");
const axios = require("axios");

const router = express.Router();

// Weather description
function getWeatherDescription(code) {
    const weatherCodes = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing Rime Fog",
        51: "Light Drizzle",
        53: "Moderate Drizzle",
        55: "Dense Drizzle",
        61: "Slight Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        71: "Slight Snow",
        73: "Moderate Snow",
        75: "Heavy Snow",
        80: "Rain Showers",
        81: "Moderate Rain Showers",
        82: "Violent Rain Showers",
        95: "Thunderstorm"
    };

    return weatherCodes[code] || "Unknown Weather";
}

// GET weather by city
router.get("/", async (req, res, next) => {

    try {
        const city = req.query.city;

        // Input validation
        if (!city || !city.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a city name."
            });
        }

        if (city.length > 100) {
            return res.status(400).json({
                success: false,
                message: "City name is too long."
            });
        }

        // External Geocoding API
        const geoResponse = await axios.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            {
                params: {
                    name: city.trim(),
                    count: 1,
                    language: "en",
                    format: "json"
                },
                timeout: 10000
            }
        );

        if (!geoResponse.data.results ||
            geoResponse.data.results.length === 0) {

            return res.status(404).json({
                success: false,
                message: "City not found. Please try another city."
            });
        }

        const location = geoResponse.data.results[0];

        // External Weather API
        const weatherResponse = await axios.get(
            "https://api.open-meteo.com/v1/forecast",
            {
                params: {
                    latitude: location.latitude,
                    longitude: location.longitude,
                    current: [
                        "temperature_2m",
                        "relative_humidity_2m",
                        "apparent_temperature",
                        "is_day",
                        "precipitation",
                        "weather_code",
                        "wind_speed_10m"
                    ].join(","),
                    timezone: "auto"
                },
                timeout: 10000
            }
        );

        const current = weatherResponse.data.current;

        // Send weather data
        res.json({
            success: true,
            location: {
                city: location.name,
                country: location.country,
                latitude: location.latitude,
                longitude: location.longitude
            },
            weather: {
                temperature: current.temperature_2m,
                feelsLike: current.apparent_temperature,
                humidity: current.relative_humidity_2m,
                windSpeed: current.wind_speed_10m,
                precipitation: current.precipitation,
                condition: getWeatherDescription(
                    current.weather_code
                ),
                isDay: current.is_day === 1,
                time: current.time
            }
        });

    } catch (error) {

        console.error("Weather API Error:", error.message);

        if (error.response) {
            return res.status(502).json({
                success: false,
                message: "External weather service returned an error."
            });
        }

        if (error.code === "ECONNABORTED") {
            return res.status(504).json({
                success: false,
                message: "Weather service timed out. Try again."
            });
        }

        next(error);
    }
});

module.exports = router;