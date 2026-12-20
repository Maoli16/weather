import { API_KEY, BASE_URL } from "./config.js";


const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

async function getWeather(city) {

    try {

        message.textContent = "Завантаження...";
        searchBtn.disabled = true;

        const response = await fetch(
            `${BASE_URL}/weather?q=${encodeURIComponent(city)}&units=metric&lang=ua&appid=${API_KEY}`
        );

        if (!response.ok) {

            if (response.status === 404) {
                throw new Error("Місто не знайдено!");
            }

            if (response.status === 401) {
                throw new Error("Невірний API-ключ!");
            }

            throw new Error("Помилка отримання погоди!");

        }

        const data = await response.json();

        renderWeather(data);

        localStorage.setItem("city", data.name);

        message.textContent = "";

    } catch (error) {

        showError(error.message);

    } finally {

        searchBtn.disabled = false;

    }

}


function renderWeather(data) {

    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;

    document.getElementById("temperature").textContent =
        `${Math.round(data.main.temp)}°C`;

    document.getElementById("feelsLike").textContent =
        `${Math.round(data.main.feels_like)}°C`;

    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;

    document.getElementById("wind").textContent =
        `${data.wind.speed} м/с`;

    document.getElementById("pressure").textContent =
        `${data.main.pressure} гПа`;

    document.getElementById("weatherDescription").textContent =
        data.weather[0].description;


    const icon = data.weather[0].icon;

    document.getElementById("weatherIcon").src =
        `https://openweathermap.org/img/wn/${icon}@2x.png`;

}


function showError(error) {

    message.textContent = error;

}


searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (!city) {
        showError("Введіть назву міста!");
        return;
    }

    getWeather(city);

});


// Enter
cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        searchBtn.click();
    }

});



const savedCity = localStorage.getItem("city") || "Kyiv";

getWeather(savedCity);
