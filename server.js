
var express = require("express");
var cors = require("cors");

var app = express();
var PORT = 3000;

app.use(cors({
    origin: "http://127.0.0.1:5500"
}));

var PLANETS_API_URL = "https://api.le-systeme-solaire.net/rest/bodies/";
var PLANETS_API_KEY = "215c2553-8c77-44ba-88a6-0c29e2ff6585";

app.get("/api/planets", async function (req, res) {
    try {
        console.log("Planets request received...");

        var response = await fetch(PLANETS_API_URL, {
            headers: {
                "Authorization": "Bearer " + PLANETS_API_KEY
            }
        });

        var data = await response.json();

        console.log("External API Status:", response.status);

        if (!response.ok) {
            console.log("API Error:", data);

            return res.status(response.status).json(data);
        }

        console.log("Planets loaded successfully!");

        res.json(data);

    } catch (error) {
        console.log("Original Error:", error.message);

        res.status(500).json({
            error: error.message
        });
    }
});

app.listen(PORT, function () {
    console.log("COSMOS Server is running on http://localhost:" + PORT);
});
