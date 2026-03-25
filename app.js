require("dotenv").config();
const fs = require("fs");
const axios = require("axios");

const API_KEY = process.env.API_KEY;

// Read orders
const orders = JSON.parse(fs.readFileSync("orders.json", "utf-8"));

// Fetch weather
async function getWeather(city) {
  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather`,
      {
        params: {
          q: city,
          appid: API_KEY
        }
      }
    );

    return response.data.weather[0].main;

  } catch (error) {
  console.error(`❌ ${city}:`, error.response?.data || error.message);
  return null;
}
}

// AI-style apology generator
function generateApology(customer, city, weather) {
  return `Hi ${customer}, your order to ${city} is delayed due to ${weather.toLowerCase()}. We truly appreciate your patience and understanding!`;
}

// Main logic
async function processOrders() {
  console.log("🚀 Processing orders...\n");

  const results = await Promise.all(
    orders.map(async (order) => {
      const weather = await getWeather(order.city);

      if (!weather) {
        order.error = "Invalid city or API error";
        return order;
      }

      if (["Rain", "Snow", "Extreme"].includes(weather)) {
        order.status = "Delayed";
        order.message = generateApology(order.customer, order.city, weather);
      } else {
        order.status = "On Time";
      }

      return order;
    })
  );

  // Save updated data
  fs.writeFileSync("orders.json", JSON.stringify(results, null, 2));

  console.log("✅ Orders processed successfully!\n");
}

processOrders();