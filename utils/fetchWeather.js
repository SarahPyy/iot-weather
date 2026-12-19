const axios = require("axios");

const OPEN_METEO = "https://api.open-meteo.com/v1/forecast";
const MET_NO = "https://api.met.no/weatherapi/locationforecast/2.0/compact";
const LAT = 36.75;
const LON = 3.06;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Source principale : Open-Meteo
async function fromOpenMeteo() {
  const { data } = await axios.get(OPEN_METEO, {
    params: {
      latitude: LAT,
      longitude: LON,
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
  const hourKey = data.current_weather.time.slice(0, 13) + ":00";
  const idx = data.hourly.time.indexOf(hourKey);
  if (idx === -1) {
    throw new Error("Heure courante introuvable dans les données horaires");
  }

  return { temperature, humidity: data.hourly.relativehumidity_2m[idx] };
}

// Source de secours : MET Norway
async function fromMetNo() {
  const { data } = await axios.get(MET_NO, {
    params: { lat: LAT, lon: LON },
    headers: { "User-Agent": "Chiheb" },
    timeout: 10000,
  });

  const d = data.properties.timeseries[0].data.instant.details;
  return { temperature: d.air_temperature, humidity: d.relative_humidity };
}

async function fetchWeather() {
  let weather;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      weather = await fromOpenMeteo();
      break;
    } catch (err) {
      console.warn(`Open-Meteo tentative ${attempt}/3 échouée :`, err.message);
      if (attempt < 3) await sleep(attempt * 2000); 
    }
  }

  if (!weather) {
    console.warn("Open-Meteo indisponible, utilisation de MET Norway");
    weather = await fromMetNo();
  }

  return {
    temperature: weather.temperature,
    humidity: weather.humidity,
    timestamp: new Date(),
  };
}

module.exports = fetchWeather;
