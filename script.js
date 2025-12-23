const API_KEY = "81e1999550be489073be4fd1efa5deab";
const form = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const currentWeatherDiv = document.getElementById("currentWeather");
const forecastDiv = document.getElementById("forecast");
const loading = document.getElementById("loading");
const errorDiv = document.getElementById("error");
const saveFavBtn = document.getElementById("saveFav");
const favDiv = document.getElementById("favorites");


document.getElementById("geoBtn").addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    const data = await res.json();
    displayCurrentWeather(data);
  });
});

// Load saved city
window.addEventListener("load", () => {
  const savedCity = localStorage.getItem("city");
  if (savedCity) {
    fetchWeather(savedCity);
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) {
    localStorage.setItem("city", city);
    fetchWeather(city);
  }
});

async function fetchWeather(city) {
  if (!city) return;

  localStorage.setItem("city", city);
  loading.classList.remove("hidden");
  errorDiv.textContent = "";
  currentWeatherDiv.innerHTML = "";
  forecastDiv.innerHTML = "";

  try {
    const weatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;

    const weatherRes = await fetch(weatherURL);
    if (!weatherRes.ok) {
      const err = await weatherRes.json();
      throw new Error(err.message);
    }

    const weatherData = await weatherRes.json();
    displayCurrentWeather(weatherData);

    const forecastRes = await fetch(forecastURL);
    const forecastData = await forecastRes.json();
    displayForecast(forecastData);

  } catch (error) {
    errorDiv.textContent = `⚠️ ${error.message}`;
  } finally {
    loading.classList.add("hidden");
  }
}

saveFavBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) return;

  let favs = JSON.parse(localStorage.getItem("favorites")) || [];
  if (!favs.includes(city)) {
    favs.push(city);
    localStorage.setItem("favorites", JSON.stringify(favs));
    displayFavorites();
  }
});

function displayFavorites() {
  favDiv.innerHTML = "";
  const favs = JSON.parse(localStorage.getItem("favorites")) || [];

  favs.forEach(city => {
    const btn = document.createElement("button");
    btn.textContent = city;
    btn.onclick = () => fetchWeather(city);
    favDiv.appendChild(btn);
  });
}

displayFavorites();


function displayCurrentWeather(data) {
  currentWeatherDiv.innerHTML = `
    <h2>${data.name}</h2>
    <p>🌡️ Temperature: ${data.main.temp}°C</p>
    <p>🌥️ Condition: ${data.weather[0].description}</p>
    <p>💨 Wind: ${data.wind.speed} m/s</p>
  `;
}

function displayForecast(data) {
  const dailyData = data.list.filter(item =>
    item.dt_txt.includes("12:00:00")
  );

  dailyData.forEach(day => {
    const card = document.createElement("div");
    card.classList.add("card");

    card.innerHTML = `
      <h4>${new Date(day.dt_txt).toDateString()}</h4>
      <p>🌡️ ${day.main.temp}°C</p>
      <p>${day.weather[0].description}</p>
    `;

    forecastDiv.appendChild(card);
  });
}
