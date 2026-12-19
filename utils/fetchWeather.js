const axios = require("axios");
const API_URL = "https://api.open-meteo.com/v1/forecast";

async function fetchWeather() {
  const { data } = await axios.get(API_URL, {
    params: {
      latitude: 36.75,
      longitude: 3.06,
      current_weather: true,
      hourly: "relativehumidity_2m",
      timezone: "UTC",
    },
    timeout: 10000,
  });
  if (!data.current_weather || !data.hourly) {
    throw new Error("Réponse Open-Meteo invalide");
  }
  const temperature = data.current_weather.temperature;
  const time = data.current_weather.time; 
  const hourKey = time.slice(0, 13) + ":00";
  const idx = data.hourly.time.indexOf(hourKey);
  if (idx === -1) {
    throw new Error("Heure courante introuvable dans les données horaires");
  }
  const humidity = data.hourly.relativehumidity_2m[idx];
  return {
    temperature,
    humidity,
    timestamp: new Date(),
    //timestamp: new Date(time + "Z"),
  };
}

module.exports = fetchWeather;