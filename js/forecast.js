
import { API_KEY, BASE_URL } from "./config.js";




const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const hourlyForecast = document.getElementById("hourlyForecast");
const dailyForecast = document.getElementById("dailyForecast");



let chartInstance = null;


//////// прогноз погоди ////////

async function getForecast(city) {

    try {

      
        message.textContent = "Завантаження...";
        searchBtn.disabled = true;

      
        const response = await fetch(
            `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&units=metric&lang=ua&appid=${API_KEY}`
        );

       
        if (!response.ok) {

            if (response.status === 404) {
                throw new Error("Місто не знайдено!");
            }

            if (response.status === 401) {
                throw new Error("Невірний API-ключ!");
            }

            throw new Error("Помилка отримання прогнозу!");

        }

   
        const data = await response.json();

    
        localStorage.setItem("city", data.city.name);

    
        renderForecast(data);

        message.textContent = "";

    } catch (error) {

        showError(error.message);

    } finally {

        searchBtn.disabled = false;

    }

}


function renderForecast(data) {

    renderChart(data.list);

    renderHourly(data.list);

    renderDaily(data.list);

}


function renderChart(list) {

    const canvas = document.getElementById("tempChart");


    if (chartInstance) {
        chartInstance.destroy();
    }

  
    const nextHours = list.slice(0, 8);


    const labels = nextHours.map(item =>
        item.dt_txt.split(" ")[1].slice(0, 5)
    );


    const temperatures = nextHours.map(item =>
        Math.round(item.main.temp)
    );

   
    chartInstance = new Chart(canvas, {

        type: "line",

        data: {

            labels: labels,

            datasets: [{

                label: "Температура °C",
                data: temperatures,

                borderColor: "#71c9ff",
                backgroundColor: "rgba(113, 201, 255, 0.2)",

                fill: true,
                tension: 0.4,

                pointRadius: 5,
                pointBackgroundColor: "#ffffff"

            }]

        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            plugins: {

                legend: {
                    labels: {
                        color: "#ffffff"
                    }
                },

                tooltip: {
                    enabled: true
                }

            },

            scales: {

                x: {

                    ticks: {
                        color: "#ffffff"
                    },

                    grid: {
                        color: "rgba(255,255,255,0.1)"
                    }

                },

                y: {

                    ticks: {
                        color: "#ffffff",
                        callback: value => value + "°C"
                    },

                    grid: {
                        color: "rgba(255,255,255,0.1)"
                    }

                }

            }

        }

    });

}



function renderHourly(list) {

   
    const nextHours = list.slice(0, 8);

    hourlyForecast.innerHTML = "";

    // створення карток
    nextHours.forEach(item => {

        const time = item.dt_txt.split(" ")[1].slice(0, 5);
        const temperature = Math.round(item.main.temp);
        const icon = item.weather[0].icon;

        const card = document.createElement("div");

        card.className = "hour-card";

        card.innerHTML = `

            <p>${time}</p>

            <img
                src="https://openweathermap.org/img/wn/${icon}@2x.png"
                alt="Погода"
            >

            <strong>${temperature}°C</strong>

        `;

        hourlyForecast.appendChild(card);

    });

}


//////// прогноз на 5 днів ////////

function renderDaily(list) {

    dailyForecast.innerHTML = "";

  
    const days = {};

    list.forEach(item => {

        const date = item.dt_txt.split(" ")[0];

        if (!days[date]) {
            days[date] = [];
        }

        days[date].push(item);

    });


   
    const dates = Object.keys(days).slice(0, 5);

    dates.forEach(date => {

        const items = days[date];

        // температури
        const temperatures = items.map(item =>
            item.main.temp
        );

        // вологість
        const humidities = items.map(item =>
            item.main.humidity
        );

        // мінімальна температура
        const minTemp = Math.round(Math.min(...temperatures));

        // максимальна температура
        const maxTemp = Math.round(Math.max(...temperatures));

        //  вологість
        const averageHumidity = Math.round(
            humidities.reduce((sum, value) => sum + value, 0) /
            humidities.length
        );

        // іконка погоди
        const representative =
            items.find(item => item.dt_txt.includes("12:00")) ||
            items[0];

        const icon = representative.weather[0].icon;

        // дати
        const formattedDate = new Date(date + "T12:00:00")
            .toLocaleDateString("uk-UA", {
                day: "numeric",
                month: "short"
            });

        //  картки
        const card = document.createElement("div");

        card.className = "day-card";

        card.innerHTML = `

            <h3>${formattedDate}</h3>

            <img
                src="https://openweathermap.org/img/wn/${icon}@2x.png"
                alt="Погода"
            >

            <p>${representative.weather[0].description}</p>

            <strong>${minTemp}° / ${maxTemp}°</strong>

            <p> ${averageHumidity}%</p>

        `;

        dailyForecast.appendChild(card);

    });

}


//////// помилки ////////

function showError(error) {

    message.textContent = error;

    hourlyForecast.innerHTML = "";
    dailyForecast.innerHTML = "";

    if (chartInstance) {
        chartInstance.destroy();
        chartInstance = null;
    }

}


//////// пошук за кнопкою ////////

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (!city) {
        showError("Введіть назву міста!");
        return;
    }

    getForecast(city);

});


//////// пошук за Enter ////////

cityInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        searchBtn.click();
    }

});


//////// завантаження збереженого міста ////////

const savedCity = localStorage.getItem("city") || "Kyiv";

getForecast(savedCity);