const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherResult = document.getElementById("weatherResult");

// Get weather information
async function getWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name!";
        weatherResult.classList.add("hidden");
        return;
    }

    message.textContent = "Loading weather information...";
    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    weatherResult.classList.add("hidden");

    try {

        const response = await fetch(
            `/api/weather?city=${encodeURIComponent(city)}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to fetch weather.");
        }

        displayWeather(data);

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}

// Display weather information
function displayWeather(data) {

    const location = data.location;
    const weather = data.weather;

    document.getElementById("cityName").textContent =
        location.city;

    document.getElementById("countryName").textContent =
        location.country;

    document.getElementById("temperature").textContent =
        weather.temperature;

    document.getElementById("condition").textContent =
        weather.condition;

    document.getElementById("feelsLike").textContent =
        weather.feelsLike + " °C";

    document.getElementById("humidity").textContent =
        weather.humidity + "%";

    document.getElementById("windSpeed").textContent =
        weather.windSpeed + " km/h";

    document.getElementById("precipitation").textContent =
        weather.precipitation + " mm";

    document.getElementById("dayStatus").textContent =
        weather.isDay ? "☀️ Daytime" : "🌙 Nighttime";

    document.getElementById("weatherTime").textContent =
        "Local Time: " + weather.time.replace("T", " ");

    weatherResult.classList.remove("hidden");
}

// Search when Enter is pressed
cityInput.addEventListener("keypress", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});