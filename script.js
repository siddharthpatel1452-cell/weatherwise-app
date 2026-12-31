
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const weatherResult = document.getElementById("weatherResult");
const forecastContainer = document.getElementById("forecastContainer");

const cityName = document.getElementById("cityName");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const feelsLike = document.getElementById("feelsLike");

// Convert weather codes into descriptions and icons
function getWeatherInfo(code) {
    if (code === 0) return { description: "Clear Sky", icon: "☀️" };
    if (code <= 3) return { description: "Partly Cloudy", icon: "⛅" };
    if (code === 45 || code === 48) return { description: "Foggy", icon: "🌫️" };
    if (code >= 51 && code <= 57) return { description: "Drizzle", icon: "🌦️" };
    if (code >= 61 && code <= 67) return { description: "Rain", icon: "🌧️" };
    if (code === 71 || code === 73 || code === 75 || code === 77) {
        return { description: "Snow", icon: "❄️" };
    }
    if (code >= 80 && code <= 82) return { description: "Rain Showers", icon: "🌧️" };
    if (code === 85 || code === 86) return { description: "Snow Showers", icon: "🌨️" };
    if (code === 95 || code === 96 || code === 99) {
        return { description: "Thunderstorm", icon: "⛈️" };
    }

    return { description: "Unknown Weather", icon: "🌤️" };
}

// Fetch weather information
async function getWeather(city) {
    if (!city) {
        message.textContent = "Please enter a city name.";
        return;
    }

    if (!/^[\p{L}\s.'-]+$/u.test(city)) {
        message.textContent = "Please enter a valid city name.";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";
    message.textContent = "Fetching weather information...";
    weatherResult.hidden = true;
    forecastContainer.innerHTML = "";

    try {
        // Step 1: Find city coordinates
        const geoUrl =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Unable to find the city. Please try again.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please check the spelling.");
        }

        const location = geoData.results[0];

        // Step 2: Get weather using coordinates
        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const weatherData = await weatherResponse.json();

        // Step 3: Display current weather
        const current = weatherData.current;
        const info = getWeatherInfo(current.weather_code);

        cityName.textContent =
            `${location.name}, ${location.country || ""}`;

        weatherIcon.textContent = info.icon;
        temperature.textContent =
            `${Math.round(current.temperature_2m)}°C`;

        condition.textContent = info.description;
        humidity.textContent =
            `${current.relative_humidity_2m}%`;

        wind.textContent =
            `${current.wind_speed_10m} km/h`;

        feelsLike.textContent =
            `${Math.round(current.apparent_temperature)}°C`;

        // Step 4: Display five-day forecast
        const daily = weatherData.daily;

        daily.time.forEach((date, index) => {
            const forecastInfo = getWeatherInfo(daily.weather_code[index]);

            const day = new Date(`${date}T12:00:00`).toLocaleDateString(
                "en-US",
                { weekday: "short" }
            );

            const card = document.createElement("div");
            card.className = "forecast-card";

            const heading = document.createElement("h3");
            heading.textContent = day;

            const icon = document.createElement("div");
            icon.className = "forecast-icon";
            icon.textContent = forecastInfo.icon;

            const description = document.createElement("p");
            description.textContent = forecastInfo.description;

            const temp = document.createElement("p");
            temp.className = "forecast-temp";
            temp.textContent =
                `${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°`;

            card.append(heading, icon, description, temp);
            forecastContainer.appendChild(card);
        });

        weatherResult.hidden = false;
        message.textContent = "Weather updated successfully!";

    } catch (error) {
        message.textContent = error.message ||
            "Something went wrong. Please try again.";
    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}

// Search button
searchBtn.addEventListener("click", () => {
    getWeather(cityInput.value.trim());
});

// Press Enter to search
cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        getWeather(cityInput.value.trim());
    }
});
