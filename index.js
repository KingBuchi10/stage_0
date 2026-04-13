import express from "express";
import axios from "axios";
import cors from "cors";

const app = express();

// Enable CORS for all origins
app.use(cors());

// GET /api/classify?name={name}
app.get("/api/classify", async (req, res) => {
  try {
    const { name } = req.query;

    // ---- Validation ----
    if (name === undefined || name === "") {
      return res.status(400).json({
        status: "error",
        message: "Missing or empty name parameter",
      });
    }

    if (typeof name !== "string") {
      return res.status(422).json({
        status: "error",
        message: "Name must be a string",
      });
    }

    // ---- Call Genderize API ----
    const response = await axios.get(
      `https://api.genderize.io?name=${encodeURIComponent(name)}`
    );

    const { gender, probability, count } = response.data;

    // ---- Edge Case Handling ----
    if (gender === null || count === 0) {
      return res.status(200).json({
        status: "error",
        message: "No prediction available for the provided name",
      });
    }

    // ---- Processing ----
    const sample_size = count;

    const is_confident =
      probability >= 0.7 && sample_size >= 100;

    const processed_at = new Date().toISOString();

    // ---- Success Response ----
    return res.status(200).json({
      status: "success",
      data: {
        name: name.toLowerCase(),
        gender,
        probability,
        sample_size,
        is_confident,
        processed_at,
      },
    });

  } catch (error) {
    // ---- Error Handling ----
    if (error.response) {
      return res.status(502).json({
        status: "error",
        message: "Upstream API error",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
});

// ---- Start Server ----
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});