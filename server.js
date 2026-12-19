require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const readingRoutes = require("./routes/readingRoutes");
const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");
const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/WeatherDB";

app.use(express.json());
app.use(express.static("public"));
app.use("/api", readingRoutes);

async function fetchAndStore() {
  try {
    const data = await fetchWeather();
    await Reading.create(data);
    console.log(`[${new Date().toISOString()}] Mesure stockée :`, data.temperature, "°C /", data.humidity, "%");
  } catch (err) {
    console.error("fetchAndStore error:", err.message);
  }
}

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Connecté à MongoDB");
    app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
    fetchAndStore(); 
    setInterval(fetchAndStore, 60 * 60 * 1000); 
  })
  .catch((err) => {
    console.error("Erreur de connexion MongoDB :", err.message);
    process.exit(1);
  });
