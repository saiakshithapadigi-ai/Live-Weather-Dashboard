
const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");

const currentWeather = document.getElementById("currentWeather");
const forecastSection = document.getElementById("forecastSection");

const cityName = document.getElementById("cityName");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");

const forecast = document.getElementById("forecast");

// Weather code descriptions and icons
function getWeatherInfo(code) {
    if (code === 0) return ["Clear Sky", "☀️"];
    if (code <= 3) return ["Partly Cloudy", "🌤️"];
    if (code <= 48) return ["Foggy", "🌫️"];
    if (code <= 57) return ["Drizzle", "🌦️"];
    if (code <= 67) return ["Rain", "🌧️"];
    if (code <= 77) return ["Snow", "❄️"];
    if (code <= 82) return ["Rain Showers", "🌦️"];
    if (code <= 86) return ["Snow Showers", "🌨️"];
    if (code <= 99) return ["Thunderstorm", "⛈️"];

    return ["Unknown Weather", "🌡️"];
}

// Search city using Open-Meteo Geocoding API
async function getCityCoordinates(city) {
    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to search for this city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Try another city.");
    }

    return data.results[0];
}

// Get weather forecast
async function getWeather(latitude, longitude) {
    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to get weather information.");
    }

    return await response.json();
}

// Display current weather
function displayCurrentWeather(city, data) {
    const current = data.current;
    const info = getWeatherInfo(current.weather_code);

    cityName.textContent = `${city.name}, ${city.country}`;
    weatherIcon.textContent = info[1];
    temperature.textContent = `${Math.round(current.temperature_2m)}°C`;
    description.textContent = info[0];

    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    currentWeather.classList.remove("hidden");
}

// Display five-day forecast
function displayForecast(data) {
    forecast.innerHTML = "";

    const daily = data.daily;

    daily.time.forEach((date, index) => {
        const info = getWeatherInfo(daily.weather_code[index]);

        const card = document.createElement("div");
        card.className = "forecast-card";

        const day = new Date(date + "T00:00:00")
            .toLocaleDateString("en-US", { weekday: "short" });

        card.innerHTML = `
            <h3>${day}</h3>
            <div class="icon">${info[1]}</div>
            <p>${info[0]}</p>
            <p>Max: ${Math.round(daily.temperature_2m_max[index])}°C</p>
            <p>Min: ${Math.round(daily.temperature_2m_min[index])}°C</p>
        `;

        forecast.appendChild(card);
    });

    forecastSection.classList.remove("hidden");
}

// Handle search button
weatherForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name.";
        return;
    }

    message.textContent = "Loading weather information...";
    currentWeather.classList.add("hidden");
    forecastSection.classList.add("hidden");

    try {
        const location = await getCityCoordinates(city);

        const weatherData = await getWeather(
            location.latitude,
            location.longitude
        );

        displayCurrentWeather(location, weatherData);
        displayForecast(weatherData);

        message.textContent = "Weather updated successfully!";

        localStorage.setItem("lastCity", city);

    } catch (error) {
        message.textContent = error.message;
    }
});

// Load previous searched city
window.addEventListener("DOMContentLoaded", function() {
    const lastCity = localStorage.getItem("lastCity");

    if (lastCity) {
        cityInput.value = lastCity;
    }
});
