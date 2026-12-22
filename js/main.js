
/* =========================================
   COSMOS - Space Explorer
   JavaScript
========================================= */


/* =========================================
   1. API SETTINGS
========================================= */

// NASA API
var NASA_API_URL = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";

// Space Launches API
var LAUNCHES_API_URL =
    "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/";

var PLANETS_API_URL = "http://localhost:3000/api/planets";


/* =========================================
   2. HTML ELEMENTS
========================================= */

var apodDateLabel = document.getElementById("apod-date");
var apodDateInput = document.getElementById("apod-date-input");
var loadDateButton = document.getElementById("load-date-btn");
var todayButton = document.getElementById("today-apod-btn");

var apodLoading = document.getElementById("apod-loading");
var apodImage = document.getElementById("apod-image");
var apodVideoContainer = document.getElementById("apod-video-container");

var apodTitle = document.getElementById("apod-title");
var apodDateDetail = document.getElementById("apod-date-detail");
var apodExplanation = document.getElementById("apod-explanation");
var apodCopyright = document.getElementById("apod-copyright");
var apodDateInfo = document.getElementById("apod-date-info");
var apodMediaType = document.getElementById("apod-media-type");

var fullImageLink = document.getElementById("apod-full-image-link");

var currentApodImageUrl = "";


// Launches Elements
var featuredLaunchName = document.getElementById("featured-launch-name");
var featuredLaunchProvider = document.getElementById("featured-launch-provider");
var featuredLaunchDate = document.getElementById("featured-launch-date");
var featuredLaunchTime = document.getElementById("featured-launch-time");
var featuredLaunchLocation = document.getElementById("featured-launch-location");
var featuredLaunchCountry = document.getElementById("featured-launch-country");
var featuredLaunchImage = document.getElementById("featured-launch-image");

var launchesTotal = document.getElementById("launches-total");
var launchesGrid = document.getElementById("launches-grid");

/* =========================================
   3. HELPER FUNCTIONS
========================================= */

// Format date
function formatDate(dateString) {
    if (!dateString) return "Date unavailable";

    var date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}


// Show loading
function showApodLoading() {
    apodLoading.classList.remove("hidden");

    apodLoading.innerHTML =
        '<div class="animate-pulse text-center">' +
            '<i class="fa-solid fa-satellite text-4xl text-blue-400 mb-4"></i>' +
            '<p class="text-slate-300">Loading space image...</p>' +
        '</div>';
}


// Show error
function showApodError(message) {
    apodLoading.classList.remove("hidden");

    apodLoading.innerHTML =
        '<div class="text-center p-6">' +
            '<i class="fa-solid fa-triangle-exclamation text-3xl text-red-400 mb-3"></i>' +
            '<p class="text-slate-300">' + message + '</p>' +
        '</div>';
}

// Get today's date
function getTodayDate() {
    var today = new Date();

    return today.toISOString().split("T")[0];
}


/* =========================================
   4. TODAY IN SPACE - NASA API
========================================= */


async function getApod(date = "") {

    showApodLoading();

    apodImage.classList.add("hidden");
    apodVideoContainer.classList.add("hidden");

    try {

        // Build API URL
        var requestUrl = NASA_API_URL;

        if (date) {
            var formattedDate = date.replace(/-/g, "").slice(2);
            requestUrl += "/" + formattedDate;
        }

        // Fetch API
        var response = await fetch(requestUrl);

        if (!response.ok) {
            throw new Error("NASA API Error: " + response.status);
        }

        // Convert response to JSON
        var data = await response.json();

        // Latest endpoint returns an array
        if (Array.isArray(data)) {
            data = data[0];
        }

        if (!data) {
            throw new Error("No APOD data found.");
        }

        // Save image URL
        currentApodImageUrl = data.hdurl || "";

        // Update title
        apodTitle.textContent =
            data.title || "Astronomy Picture of the Day";

        // Update dates
        apodDateLabel.textContent =
            "Astronomy Picture of the Day - " + formatDate(data.date);

        apodDateDetail.innerHTML =
            '<i class="fa-regular fa-calendar mr-2"></i>' +
            formatDate(data.date);

        apodDateInfo.textContent = data.date || "Not available";

        // Update description
        apodExplanation.textContent =
            data.explanation || "No description available.";

        // Update media type
        apodMediaType.textContent = data.media_type || "Image";

        // Update copyright
        if (data.copyright) {
            apodCopyright.textContent =
                "Image Credit: " + data.copyright;

            apodCopyright.classList.remove("hidden");
        } else {
            apodCopyright.classList.add("hidden");
        }

        // Display image
        if (data.media_type === "image" && currentApodImageUrl) {

            apodImage.src = currentApodImageUrl;
            apodImage.alt = data.title || "NASA Space Image";

            apodImage.onload = function () {
                apodLoading.classList.add("hidden");
            };

            apodImage.onerror = function () {
                showApodError("Unable to display this image.");
            };

            apodImage.classList.remove("hidden");

            if (fullImageLink) {
                fullImageLink.href = currentApodImageUrl;
            }

        } else {

            // New API URL is an article link, not a video file
            apodVideoContainer.innerHTML =
                '<div class="text-center p-6">' +
                    '<i class="fa-solid fa-circle-play text-4xl text-blue-400 mb-4"></i>' +
                    '<p class="text-white mb-4">Watch this APOD on NASA website</p>' +
                    '<a href="' + data.url + '" target="_blank" rel="noopener noreferrer" ' +
                    'class="text-blue-400 hover:text-blue-300 underline">' +
                    'Open NASA Video / Article' +
                    '</a>' +
                '</div>';

            apodVideoContainer.classList.remove("hidden");
            apodLoading.classList.add("hidden");

            if (fullImageLink) {
                fullImageLink.href = data.url || "";
            }
        }

        // Update date input
        if (apodDateInput) {
            apodDateInput.value = data.date;
        }

    } catch (error) {

        console.error("NASA APOD Error:", error);

        showApodError(
            "Unable to load the space image. Please try again."
        );
    }
}


// =========================================
// 2. LAUNCHES API
// =========================================

// Format launch date
function formatLaunchDate(date) {

    if (!date) {
        return "Date not available";
    }

    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

// Format launch time
function formatLaunchTime(date) {

    if (!date) {
        return "TBD";
    }

    return new Date(date).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
        timeZoneName: "short"
    });
}

// Prevent API text from being treated as HTML
function escapeLaunchHTML(value) {

    return String(value || "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

// Get Upcoming Launches
async function getLaunches() {

    try {

        launchesGrid.innerHTML =
            '<div class="col-span-full text-center py-10 text-slate-400">' +
            '<i class="fa-solid fa-spinner fa-spin text-2xl"></i>' +
            '<p class="mt-3">Loading upcoming launches...</p>' +
            '</div>';

        var response = await fetch(
            LAUNCHES_API_URL +
            "?limit=10&hide_recent_previous=true&ordering=net"
        );

        if (!response.ok) {
            throw new Error("Launches API Error: " + response.status);
        }

        var data = await response.json();

        var launches = data.results || [];

        if (launches.length === 0) {
            throw new Error("No upcoming launches found.");
        }

        // Update total
        launchesTotal.textContent =
            data.count + " Upcoming Launches";

        // Featured Launch
        var featured = launches[0];

        featuredLaunchName.textContent =
            featured.name || "Unknown Mission";

        featuredLaunchProvider.textContent =
            featured.launch_service_provider?.name || "Unknown Provider";

        featuredLaunchDate.textContent =
            formatLaunchDate(featured.net);

        featuredLaunchTime.textContent =
            featured.status?.abbrev === "TBD"
                ? "To Be Determined"
                : formatLaunchTime(featured.net);

        featuredLaunchLocation.textContent =
            featured.pad?.location?.name || "Unknown Location";

        featuredLaunchCountry.textContent =
            featured.pad?.country?.name || "Unknown Country";

        featuredLaunchImage.src =
            featured.image?.image_url ||
            "./assets/images/launch-placeholder.png";

        featuredLaunchImage.onerror = function () {
            this.src = "./assets/images/launch-placeholder.png";
        };

        // Display remaining launches
        launchesGrid.innerHTML = "";

        launches.slice(1).forEach(function (launch) {

            var launchName = escapeLaunchHTML(launch.name);

            var provider = escapeLaunchHTML(
                launch.launch_service_provider?.name || "Unknown Provider"
            );

            var location = escapeLaunchHTML(
                launch.pad?.location?.name || "Unknown Location"
            );

            var status = escapeLaunchHTML(
                launch.status?.name || "Unknown"
            );

            var image =
                launch.image?.image_url ||
                "./assets/images/launch-placeholder.png";

            var date = formatLaunchDate(launch.net);

            var card = document.createElement("div");

            card.className =
                "bg-slate-800/40 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/50 transition duration-300";

            card.innerHTML =
                '<div class="h-48 overflow-hidden bg-slate-900">' +
                    '<img src="' + escapeLaunchHTML(image) + '" ' +
                    'alt="' + launchName + '" ' +
                    'class="w-full h-full object-cover" ' +
                    'onerror="this.src=\'./assets/images/launch-placeholder.png\'">' +
                '</div>' +

                '<div class="p-5">' +

                    '<span class="text-xs text-blue-400 font-semibold">' +
                        status +
                    '</span>' +

                    '<h4 class="text-lg font-bold text-white mt-2 mb-3">' +
                        launchName +
                    '</h4>' +

                    '<p class="text-sm text-slate-400 mb-4">' +
                        provider +
                    '</p>' +

                    '<div class="space-y-3 text-sm text-slate-300">' +

                        '<p>' +
                            '<i class="fa-regular fa-calendar text-blue-400 mr-2"></i>' +
                            date +
                        '</p>' +

                        '<p>' +
                            '<i class="fa-solid fa-location-dot text-blue-400 mr-2"></i>' +
                            location +
                        '</p>' +

                    '</div>' +

                '</div>';

            launchesGrid.appendChild(card);

        });

    } catch (error) {

        console.error("Launches API Error:", error);

        launchesGrid.innerHTML =
            '<div class="col-span-full text-center py-10 text-red-400">' +
                '<i class="fa-solid fa-triangle-exclamation text-3xl mb-3"></i>' +
                '<p>Unable to load upcoming launches.</p>' +
                '<button onclick="getLaunches()" class="mt-4 text-blue-400 underline">' +
                    'Try Again' +
                '</button>' +
            '</div>';

        launchesTotal.textContent = "Unable to load launches";
    }
}


// =========================================
//  NAVIGATION
// =========================================

var navLinks = document.querySelectorAll(".nav-link");
var appSections = document.querySelectorAll(".app-section");

navLinks.forEach(function (link) {

    link.addEventListener("click", function (e) {

        e.preventDefault();

        // Get section name
        var sectionName = link.getAttribute("data-section");

        // Hide all sections
        appSections.forEach(function (section) {
            section.classList.add("hidden");
        });

        // Show selected section
        var selectedSection = document.getElementById(sectionName);

        if (selectedSection) {
            selectedSection.classList.remove("hidden");
        }

        // Reset navigation styles
        navLinks.forEach(function (navLink) {

            navLink.classList.remove(
                "bg-blue-500/10",
                "text-blue-400"
            );

            navLink.classList.add("text-slate-300");

        });

        // Active navigation style
        link.classList.remove("text-slate-300");

        link.classList.add(
            "bg-blue-500/10",
            "text-blue-400"
        );

    });

});


/* =========================================
   5. APOD EVENTS
========================================= */

// Load selected date
loadDateButton.addEventListener("click", function () {

    if (!apodDateInput.value) {
        alert("Please choose a date first.");
        return;
    }

    getApod(apodDateInput.value);
});


// Load today's image
todayButton.addEventListener("click", function () {
    getApod();
});


// Set maximum date
apodDateInput.max = getTodayDate();


// Load image when pressing Enter
apodDateInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {
        loadDateButton.click();
    }
});

// Planets API


function getPlanets() {
    var planetsGrid = document.getElementById("planets-grid");

    fetch(PLANETS_API_URL)
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Planets API Error: " + response.status);
            }

            return response.json();
        })
        .then(function (data) {
            var planets = data.bodies.filter(function (body) {
                return body.isPlanet === true;
            });

            console.log("All Planets:", planets);

            displayPlanets(planets);
        })
        .catch(function (error) {
            console.log("Error Loading Planets:", error);

            planetsGrid.innerHTML = `
                <div class="col-span-full text-center py-8 text-red-400">
                    <i class="fa-solid fa-triangle-exclamation text-2xl"></i>
                    <p class="mt-3">Failed to load planets</p>
                </div>
            `;
        });
}


// Display Planets

/* =========================================
   Planet Details
========================================= */

// Planet Descriptions
var planetDescriptions = {
    Mercury: "Mercury is the smallest planet in our solar system and the closest planet to the Sun.",
    Venus: "Venus is the hottest planet in our solar system, with an extremely thick atmosphere.",
    Earth: "Earth is our home planet and the only known planet to support life.",
    Mars: "Mars is known as the Red Planet because of its reddish appearance.",
    Jupiter: "Jupiter is the largest planet in our solar system and has a massive atmosphere.",
    Saturn: "Saturn is famous for its spectacular system of rings.",
    Uranus: "Uranus is an ice giant that rotates on its side.",
    Neptune: "Neptune is the most distant planet from the Sun and has extremely strong winds."
};


// Planet Facts
var planetFacts = {
    Mercury: [
        "Mercury is the smallest planet.",
        "A year on Mercury lasts only 88 Earth days.",
        "Mercury has almost no atmosphere."
    ],
    Venus: [
        "Venus is the hottest planet.",
        "Venus rotates in the opposite direction to most planets.",
        "A day on Venus is longer than its year."
    ],
    Earth: [
        "Earth is the only known planet with life.",
        "About 71% of Earth's surface is covered by water.",
        "Earth has one natural moon."
    ],
    Mars: [
        "Mars is called the Red Planet.",
        "Mars has the largest volcano in the solar system.",
        "Scientists are searching for signs of ancient life on Mars."
    ],
    Jupiter: [
        "Jupiter is the largest planet.",
        "The Great Red Spot is a giant storm.",
        "Jupiter has many natural moons."
    ],
    Saturn: [
        "Saturn has spectacular rings.",
        "Saturn is less dense than water.",
        "Its rings are mainly made of ice and rock."
    ],
    Uranus: [
        "Uranus rotates on its side.",
        "Uranus has a blue-green color.",
        "It is classified as an ice giant."
    ],
    Neptune: [
        "Neptune is the farthest planet from the Sun.",
        "Neptune has extremely fast winds.",
        "It takes about 165 Earth years to orbit the Sun."
    ]
};


// Format API Values
function formatPlanetValue(value, unit) {
    if (value === null || value === undefined || value === "") {
        return "Unknown";
    }

    return Number(value).toLocaleString("en-US") + " " + unit;
}


// Format Distance
function formatPlanetDistance(value) {
    if (!value && value !== 0) {
        return "Unknown";
    }

    return (value / 1000000).toFixed(2) + " million km";
}


// Format Scientific Values
function formatScientificValue(object, unit) {
    if (!object || object.massValue === undefined) {
        return "Unknown";
    }

    var number = Number(object.massValue) *
        Math.pow(10, Number(object.massExponent));

    return number.toExponential(2) + " " + unit;
}


// Display Planet Cards
function displayPlanets(planets) {

    var planetsGrid = document.getElementById("planets-grid");

    planetsGrid.innerHTML = "";

    planets.forEach(function (planet, index) {

        var planetName = planet.englishName;

        var planetImage = "./assets/images/" +
            planetName.toLowerCase() + ".png";

        planetsGrid.innerHTML += `
            <div
                data-planet-index="${index}"
                class="planet-card group cursor-pointer text-center p-3 md:p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50 hover:border-blue-500/60 hover:bg-slate-800 transition-all duration-300"
            >

                <div class="w-full aspect-square flex items-center justify-center mb-3 overflow-hidden">

                    <img
                        src="${planetImage}"
                        alt="${planetName}"
                        class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                    >

                </div>

                <h3 class="text-white font-semibold text-sm md:text-base">
                    ${planetName}
                </h3>

                <p class="text-slate-400 text-xs mt-1">
                    ${planet.bodyType || "Planet"}
                </p>

            </div>
        `;
    });


    // Add Click Events
    var planetCards = document.querySelectorAll(".planet-card");

    planetCards.forEach(function (card) {

        card.addEventListener("click", function () {

            var index = Number(card.getAttribute("data-planet-index"));

            showPlanetDetails(planets[index]);

            // Remove Active Style
            planetCards.forEach(function (item) {
                item.classList.remove(
                    "border-blue-500",
                    "bg-blue-500/10"
                );
            });

            // Add Active Style
            card.classList.add(
                "border-blue-500",
                "bg-blue-500/10"
            );

        });

    });


    // Select Earth By Default
    var earthIndex = planets.findIndex(function (planet) {
        return planet.englishName === "Earth";
    });

    if (earthIndex === -1) {
        earthIndex = 0;
    }

    if (planets.length > 0) {
        showPlanetDetails(planets[earthIndex]);

        planetCards[earthIndex].classList.add(
            "border-blue-500",
            "bg-blue-500/10"
        );
    }

}


// Show Planet Details
function showPlanetDetails(planet) {

    var name = planet.englishName;

    // Basic Information
    document.getElementById("planet-detail-image").src =
        "./assets/images/" + name.toLowerCase() + ".png";

    document.getElementById("planet-detail-name").textContent = name;

    document.getElementById("planet-body-type").textContent =
        planet.bodyType || "Planet";

    document.getElementById("planet-detail-description").textContent =
        planetDescriptions[name] || "Explore this amazing celestial body.";


    // Main Information
    document.getElementById("planet-distance").textContent =
        formatPlanetDistance(planet.semimajorAxis);

    document.getElementById("planet-radius").textContent =
        formatPlanetValue(planet.meanRadius, "km");

    document.getElementById("planet-mass").textContent =
        formatScientificValue(planet.mass, "kg");

    document.getElementById("planet-density").textContent =
        formatPlanetValue(planet.density, "g/cm³");

    document.getElementById("planet-orbital-period").textContent =
        formatPlanetValue(planet.sideralOrbit, "days");

    document.getElementById("planet-rotation").textContent =
        formatPlanetValue(planet.sideralRotation, "hours");

    document.getElementById("planet-moons").textContent =
        planet.moons ? planet.moons.length : 0;

    document.getElementById("planet-gravity").textContent =
        formatPlanetValue(planet.gravity, "m/s²");

    document.getElementById("planet-volume").textContent =
        formatScientificValue(planet.vol, "m³");


    // Discovery Information
    document.getElementById("planet-discoverer").textContent =
        planet.discoveredBy || "Known since antiquity";

    document.getElementById("planet-discovery-date").textContent =
        planet.discoveryDate || "Unknown";

    document.getElementById("planet-perihelion").textContent =
        formatPlanetDistance(planet.perihelion);

    document.getElementById("planet-aphelion").textContent =
        formatPlanetDistance(planet.aphelion);


    // Physical Characteristics
    document.getElementById("planet-eccentricity").textContent =
        formatPlanetValue(planet.eccentricity, "");

    document.getElementById("planet-inclination").textContent =
        formatPlanetValue(planet.inclination, "°");

    document.getElementById("planet-axial-tilt").textContent =
        formatPlanetValue(planet.axialTilt, "°");

    document.getElementById("planet-temp").textContent =
        planet.avgTemp !== null && planet.avgTemp !== undefined
            ? (planet.avgTemp - 273.15).toFixed(1) + " °C"
            : "Unknown";

    document.getElementById("planet-escape").textContent =
        formatPlanetValue(planet.escape, "km/s");


    // Interesting Facts
    var factsContainer = document.getElementById("planet-facts");

    var facts = planetFacts[name] || [
        "Explore more information about " + name + "."
    ];

    factsContainer.innerHTML = "";

    facts.forEach(function (fact) {

        factsContainer.innerHTML += `
            <li class="flex items-start gap-3">
                <i class="fa-solid fa-circle-check text-blue-400 mt-1"></i>
                <span>${fact}</span>
            </li>
        `;

    });

}



// Run Planets API





/* =========================================
   6. START NASA API
========================================= */

getApod();
getLaunches();
getPlanets();