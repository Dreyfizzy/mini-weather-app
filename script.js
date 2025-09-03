// -----------------------------
// API Setup
// -----------------------------
const apiKey = "e1598ee632868f072255a15065713dd0"; // Replace with your OpenWeatherMap API key
const apiUrl = "https://api.openweathermap.org/data/2.5/weather?units=metric&q=";

// DOM Elements
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherInfo = document.getElementById("weatherInfo");
const errorBox = document.getElementById("errorBox");
const errorMsg = document.getElementById("errorMsg");
const closeError = document.getElementById("closeError");

// -----------------------------
// Fetch Weather by City
// -----------------------------
async function getWeather(city) {
  try {
    const response = await fetch(apiUrl + city + `&appid=${apiKey}`);
    if (!response.ok) {
      showError("City not found. Please try again.");
      return;
    }

    const data = await response.json();
    renderWeather(data);
  } catch (error) {
    showError("⚠️ Failed to fetch weather. Please check your connection.");
  }
}

// -----------------------------
// Fetch Weather by Location
// -----------------------------
function getWeatherByLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      try {
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
        );
        const data = await response.json();
        renderWeather(data);
      } catch {
        showError("⚠️ Could not fetch weather for your location.");
      }
    }, () => {
      showError("⚠️ Location permission denied.");
    });
  } else {
    showError("⚠️ Geolocation not supported by this browser.");
  }
}

// -----------------------------
// Render Weather Data
// -----------------------------
function renderWeather(data) {
  const icon = getWeatherIcon(data.weather[0].main);

  weatherInfo.innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <i class="${icon}"></i>
    <p><strong>${Math.round(data.main.temp)}°C</strong> | ${data.weather[0].main}</p>
    <div class="weather-details">
      <p>🌡 Feels like: ${Math.round(data.main.feels_like)}°C</p>
      <p>💧 Humidity: ${data.main.humidity}%</p>
      <p>🌬 Wind: ${data.wind.speed} m/s</p>
      <p>🌅 Sunrise: ${formatTime(data.sys.sunrise)}</p>
      <p>🌇 Sunset: ${formatTime(data.sys.sunset)}</p>
    </div>
  `;
}

// -----------------------------
// Helpers
// -----------------------------
function getWeatherIcon(condition) {
  switch (condition.toLowerCase()) {
    case "clear": return "fa-solid fa-sun";
    case "clouds": return "fa-solid fa-cloud";
    case "rain": return "fa-solid fa-cloud-showers-heavy";
    case "snow": return "fa-solid fa-snowflake";
    case "thunderstorm": return "fa-solid fa-bolt";
    default: return "fa-solid fa-smog";
  }
}

function formatTime(unix) {
  return new Date(unix * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

function showError(message) {
  errorMsg.textContent = message;
  errorBox.classList.remove("hidden");
}

closeError.addEventListener("click", () => {
  errorBox.classList.add("hidden");
});

// -----------------------------
// Event Listeners
// -----------------------------
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) {
    getWeather(city);
  } else {
    showError("⚠️ Please enter a city name.");
  }
});

cityInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

// On load: detect location
window.onload = getWeatherByLocation;