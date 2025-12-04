const express = require("express");
const axios = require("axios");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Serve the main HTML file at "/"
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// API route: /api/search?query=chicken
app.get("/api/search", async (req, res) => {
  const query = (req.query.query || "").trim();
  if (!query) {
    return res
      .status(400)
      .json({ ok: false, message: "Missing search query." });
  }

  try {
    // TheMealDB public API - no key needed
    const url =
      "https://www.themealdb.com/api/json/v1/1/search.php?s=" +
      encodeURIComponent(query);

    const response = await axios.get(url);
    const data = response.data;

    if (!data.meals || !data.meals.length) {
      return res.status(404).json({
        ok: false,
        message: `No recipes found for "${query}".`,
      });
    }

    // Map all meals into a normalized recipe list
    const recipes = data.meals.map((meal) => {
      const ingredients = [];
      for (let i = 1; i <= 20; i++) {
        const ing = meal["strIngredient" + i];
        const measure = meal["strMeasure" + i];
        if (ing && ing.trim() !== "") {
          ingredients.push(
            ((measure || "").trim() + " " + ing.trim()).trim()
          );
        }
      }

      return {
        title: meal.strMeal || "Untitled Recipe",
        image: meal.strMealThumb || "",
        sourceUrl: meal.strSource || "",
        ingredients,
        instructionsText:
          (meal.strInstructions || "").trim() ||
          "No instructions available.",
      };
    });

    return res.json({
      ok: true,
      recipes, // <-- all candidates
    });
  } catch (err) {
    console.error("API error:", err.message);
    return res.status(500).json({
      ok: false,
      message: "Error contacting recipe provider.",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Result One (TheMealDB) running at http://localhost:${PORT}`);
});
