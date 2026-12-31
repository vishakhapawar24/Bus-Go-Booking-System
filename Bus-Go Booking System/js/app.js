
/* =====================================================
   BUSGO - BUS RESERVATION WEBSITE
   Main JavaScript File
===================================================== */


/* ================= CONFIGURATION ================= */

const GST_RATE = 0.05;
const STORAGE_KEY = "busgo_bookings_v1";
const MAX_SEATS = 6;


/* ================= SAMPLE BUS DATA ================= */

const buses = [

    {
        id: "BG101",
        name: "Coastal Express",
        type: "AC Sleeper",
        depart: "22:15",
        arrive: "01:45",
        duration: "3h 30m",
        price: 699,
        rating: 4.7,
        amenities: "AC · Charging point · Water bottle",
        booked: ["S2", "S5", "S11", "S18"]
    },

    {
        id: "BG204",
        name: "Metro Travels",
        type: "AC Seater / Sleeper",
        depart: "23:00",
        arrive: "02:40",
        duration: "3h 40m",
        price: 599,
        rating: 4.5,
        amenities: "AC · Reading light · Wi-Fi",
        booked: ["S1", "S8", "S14"]
    },

    {
        id: "BG309",
        name: "Royal Roadways",
        type: "Volvo AC Sleeper",
        depart: "21:30",
        arrive: "01:10",
        duration: "3h 40m",
        price: 849,
        rating: 4.8,
        amenities: "Volvo · Blanket · Charging point",
        booked: ["S4", "S9", "S14", "S20"]
    },

    {
        id: "BG412",
        name: "GreenLine Travels",
        type: "Non AC Sleeper",
        depart: "20:45",
        arrive: "00:30",
        duration: "3h 45m",
        price: 449,
        rating: 4.3,
        amenities: "Water bottle · Reading light",
        booked: ["S3", "S6", "S17"]
    },

    {
        id: "BG518",
        name: "Skyway Premium",
        type: "AC Seater",
        depart: "06:30",
        arrive: "10:15",
        duration: "3h 45m",
        price: 529,
        rating: 4.6,
        amenities: "AC · USB charging · Live tracking",
        booked: ["S2", "S7", "S12"]
    }

];


/* ================= APPLICATION STATE ================= */

let selectedBus = null;
let selectedSeats = [];
let passengers = [];
let currentBooking = null;

let searchDetails = {
    from: "",
    to: "",
    date: ""
};


/* ================= HELPER FUNCTION ================= */

const $ = (id) => document.getElementById(id);


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


function formatDate(dateString) {

    if (!dateString) return "";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

}


function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);

}


function getCurrentDate() {

    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


/* ================= INITIALIZATION ================= */

function init() {

    const dateInput = $("travelDate");

    if (dateInput) {

        dateInput.min = getCurrentDate();
        dateInput.value = getCurrentDate();

    }

    if ($("currentYear")) {

        $("currentYear").textContent = new Date().getFullYear();

    }


    // Search buses
    $("searchForm")?.addEventListener("submit", searchBuses);


    // Swap cities
    $("swapCities")?.addEventListener("click", swapCities);


    // Filter buses
    $("acOnly")?.addEventListener("change", renderBuses);

    $("sleeperOnly")?.addEventListener("change", renderBuses);


    // Sort buses
    $("sortBy")?.addEventListener("change", renderBuses);


    // Continue after seat selection
    $("continueBooking")?.addEventListener("click", () => {

        if (selectedSeats.length === 0) {

            alert("Please select at least one seat.");

            return;

        }

        renderPassengerForm();

        showView("passenger");

    });


    // Passenger form
    $("passengerForm")?.addEventListener("submit", submitPassenger);


    // Confirm booking
    $("confirmPayment")?.addEventListener("click", confirmBooking);


    // Initial page
    showView("home");

}


/* ================= PAGE NAVIGATION ================= */

function showView(viewName) {

    const homeSections = [
        $("home"),
        $("whyBusGo"),
        $("popularRoutes")
    ];

    const appViews = [
        "results",
        "seats",
        "passenger",
        "payment",
        "confirmation",
        "bookings"
    ];


    // Hide homepage sections when opening another view
    homeSections.forEach(section => {

        if (section) {

            section.style.display =
                viewName === "home" ? "" : "none";

        }

    });


    // Hide all application views
    appViews.forEach(view => {

        const section = $(`${view}View`);

        if (section) {

            section.style.display = "none";

        }

    });


    // Display selected application view
    if (viewName !== "home") {

        const activeView = $(`${viewName}View`);

        if (activeView) {

            activeView.style.display = "block";

        }

    }


    // Render bookings when opening booking history
    if (viewName === "bookings") {

        renderBookings();

    }


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* ================= SWAP CITIES ================= */

function swapCities() {

    const from = $("fromCity").value;
    const to = $("toCity").value;

    $("fromCity").value = to;
    $("toCity").value = from;

}


/* ================= POPULAR ROUTE SELECTION ================= */

function selectRoute(from, to) {

    $("fromCity").value = from;
    $("toCity").value = to;

    $("searchSection").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


/* ================= SEARCH BUSES ================= */

function searchBuses(event) {

    event.preventDefault();

    const from = $("fromCity").value;
    const to = $("toCity").value;
    const date = $("travelDate").value;


    if (!from || !to || !date) {

        alert("Please select departure city, destination and journey date.");

        return;

    }


    if (from === to) {

        alert("Departure city and destination cannot be the same.");

        return;

    }


    if (date < getCurrentDate()) {

        alert("Please select today or a future journey date.");

        return;

    }


    searchDetails = {
        from,
        to,
        date
    };


    selectedBus = null;
    selectedSeats = [];
    passengers = [];
    currentBooking = null;


    $("resultsTitle").textContent = `${from} to ${to}`;

    $("resultsDate").textContent =
        `Journey Date: ${formatDate(date)}`;


    // Reset filters
    $("acOnly").checked = false;
    $("sleeperOnly").checked = false;
    $("sortBy").value = "recommended";


    renderBuses();

    showView("results");

}


/* ================= RENDER BUS RESULTS ================= */

function renderBuses() {

    const busList = $("busList");

    if (!busList) return;


    let filteredBuses = [...buses];


    // AC filter
    if ($("acOnly").checked) {

        filteredBuses = filteredBuses.filter(bus =>
            bus.type.toLowerCase().includes("ac")
        );

    }


    // Sleeper filter
    if ($("sleeperOnly").checked) {

        filteredBuses = filteredBuses.filter(bus =>
            bus.type.toLowerCase().includes("sleeper")
        );

    }


    // Sorting
    const sortValue = $("sortBy").value;

    if (sortValue === "priceLow") {

        filteredBuses.sort((a, b) => a.price - b.price);

    }

    else if (sortValue === "priceHigh") {

        filteredBuses.sort((a, b) => b.price - a.price);

    }

    else if (sortValue === "rating") {

        filteredBuses.sort((a, b) => b.rating - a.rating);

    }


    $("resultCount").textContent =
        `${filteredBuses.length} buses found`;


    if (filteredBuses.length === 0) {

        busList.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-bus-front"></i>
                <h5>No buses found</h5>
                <p>Try changing your filters to see more buses.</p>
            </div>
        `;

        return;

    }


    busList.innerHTML = filteredBuses.map(bus => `

        <div class="bus-card">

            <div class="bus-card-top">

                <div>
                    <h5 class="bus-name">
                        ${escapeHTML(bus.name)}
                    </h5>

                    <span class="bus-type">
                        ${escapeHTML(bus.type)}
                    </span>
                </div>

                <span class="bus-rating">
                    <i class="bi bi-star-fill"></i>
                    ${bus.rating}
                </span>

            </div>


            <div class="bus-time-row">

                <div class="bus-time">
                    <strong>${escapeHTML(bus.depart)}</strong>
                    <small>${escapeHTML(searchDetails.from)}</small>
                </div>


                <div class="bus-duration">

                    ${escapeHTML(bus.duration)}

                    <div class="bus-duration-line"></div>

                    <span>Direct Journey</span>

                </div>


                <div class="bus-time text-end">
                    <strong>${escapeHTML(bus.arrive)}</strong>
                    <small>${escapeHTML(searchDetails.to)}</small>
                </div>

            </div>


            <div class="bus-bottom">

                <div class="bus-amenities">
                    <i class="bi bi-wifi me-1"></i>
                    ${escapeHTML(bus.amenities)}
                </div>


                <div>
                    <div class="bus-price">
                        ${formatCurrency(bus.price)}
                        <small>Per passenger</small>
                    </div>
                </div>


                <button class="btn btn-primary-custom"
                    onclick="chooseBus('${bus.id}')">

                    Select Seats
                    <i class="bi bi-arrow-right ms-2"></i>

                </button>

            </div>

        </div>

    `).join("");

}


/* ================= CHOOSE BUS ================= */

function chooseBus(busId) {

    selectedBus = buses.find(bus => bus.id === busId);

    if (!selectedBus) {

        alert("Bus details could not be found.");

        return;

    }


    selectedSeats = [];
    passengers = [];


    $("seatBusTitle").textContent = selectedBus.name;

    $("seatBusMeta").textContent =
        `${selectedBus.type} | ${searchDetails.from} to ${searchDetails.to} | ${formatDate(searchDetails.date)}`;


    renderSeats();

    updateSeatSummary();

    showView("seats");

}


/* ================= RENDER SEAT LAYOUT ================= */

function renderSeats() {

    const seatLayout = $("seatLayout");

    if (!seatLayout || !selectedBus) return;


    seatLayout.innerHTML = "";


    // Generate 24 seats in 6 rows.
    // Each row has two seats, an aisle, and two seats.

    for (let row = 0; row < 6; row++) {

        for (let seatIndex = 0; seatIndex < 4; seatIndex++) {

            const seatNumber = row * 4 + seatIndex + 1;

            const seatId = `S${seatNumber}`;

            const isBooked = selectedBus.booked.includes(seatId);

            const isSelected = selectedSeats.includes(seatId);

            const isLadiesSeat = [3, 7, 15, 19].includes(seatNumber);


            const button = document.createElement("button");

            button.type = "button";

            button.className = "seat-btn";

            button.textContent = seatNumber;

            button.style.gridColumn =
                seatIndex < 2 ? seatIndex + 1 : seatIndex + 2;

            button.style.gridRow = row + 1;

            button.setAttribute(
                "aria-label",
                `Seat ${seatNumber}${isBooked ? ", booked" : ""}`
            );


            if (isLadiesSeat) {

                button.classList.add("ladies");

            }


            if (isBooked) {

                button.classList.add("booked");

                button.disabled = true;

            }

            else if (isSelected) {

                button.classList.add("selected");

            }


            button.addEventListener("click", () => {

                toggleSeat(seatId);

            });


            seatLayout.appendChild(button);

        }

    }

}


/* ================= TOGGLE SEAT ================= */

function toggleSeat(seatId) {

    if (!selectedBus) return;


    if (selectedBus.booked.includes(seatId)) {

        return;

    }


    if (selectedSeats.includes(seatId)) {

        selectedSeats = selectedSeats.filter(
            seat => seat !== seatId
        );

    }

    else {

        if (selectedSeats.length >= MAX_SEATS) {

            alert(`You can select a maximum of ${MAX_SEATS} seats.`);

            return;

        }

        selectedSeats.push(seatId);

    }


    renderSeats();

    updateSeatSummary();

}


/* ================= FARE CALCULATION ================= */

function calculateFare() {

    const seatCount = selectedSeats.length;

    const subtotal = selectedBus
        ? selectedBus.price * seatCount
        : 0;

    const gst = subtotal * GST_RATE;

    const total = subtotal + gst;


    return {
        subtotal,
        gst,
        total
    };

}


/* ================= UPDATE SEAT SUMMARY ================= */

function updateSeatSummary() {

    const summary = $("seatSummary");

    const continueButton = $("continueBooking");

    if (!summary || !continueButton) return;


    if (selectedSeats.length === 0) {

        summary.innerHTML = `
            <p class="text-muted">
                Select seats to continue.
            </p>
        `;

        continueButton.disabled = true;

        return;

    }


    const fare = calculateFare();


    summary.innerHTML = `

        <div class="summary-row">
            <span>Bus</span>
            <strong>${escapeHTML(selectedBus.name)}</strong>
        </div>

        <div class="summary-row">
            <span>Selected Seats</span>
            <strong>${selectedSeats.length}</strong>
        </div>

        <div class="summary-row">
            <span>Seat Numbers</span>
        </div>

        <div class="selected-seat-list mb-3">
            ${selectedSeats.map(seat => `
                <span>${escapeHTML(seat)}</span>
            `).join("")}
        </div>

        <div class="summary-row">
            <span>Ticket Fare</span>
            <strong>${formatCurrency(fare.subtotal)}</strong>
        </div>

        <div class="summary-row">
            <span>GST (5%)</span>
            <strong>${formatCurrency(fare.gst)}</strong>
        </div>

        <div class="summary-row summary-total">
            <span>Total Amount</span>
            <strong>${formatCurrency(fare.total)}</strong>
        </div>

    `;


    continueButton.disabled = false;

}


/* ================= PASSENGER FORM ================= */

function renderPassengerForm() {

    const passengerFields = $("passengerFields");

    if (!passengerFields) return;


    passengerFields.innerHTML = selectedSeats.map((seat, index) => `

        <div class="passenger-item">

            <h6>
                <i class="bi bi-person-circle me-2"></i>
                Passenger ${index + 1} - Seat ${escapeHTML(seat)}
            </h6>


            <div class="row g-3">

                <div class="col-md-7">

                    <label class="form-label"
                        for="passengerName${index}">

                        Full Name

                    </label>

                    <input type="text"
                        class="form-control"
                        id="passengerName${index}"
                        placeholder="Enter passenger name"
                        minlength="2"
                        maxlength="60"
                        required>

                </div>


                <div class="col-md-5">

                    <label class="form-label"
                        for="passengerAge${index}">

                        Age

                    </label>

                    <input type="number"
                        class="form-control"
                        id="passengerAge${index}"
                        placeholder="Enter age"
                        min="1"
                        max="120"
                        required>

                </div>

            </div>

        </div>

    `).join("");


    renderFareSummary("passengerSummary");

}


/* ================= FARE SUMMARY ================= */

function renderFareSummary(targetId) {

    const target = $(targetId);

    if (!target || !selectedBus) return;


    const fare = calculateFare();


    target.innerHTML = `

        <div class="summary-row">
            <span>Route</span>
            <strong>
                ${escapeHTML(searchDetails.from)}
                to
                ${escapeHTML(searchDetails.to)}
            </strong>
        </div>

        <div class="summary-row">
            <span>Journey Date</span>
            <strong>${formatDate(searchDetails.date)}</strong>
        </div>

        <div class="summary-row">
            <span>Bus</span>
            <strong>${escapeHTML(selectedBus.name)}</strong>
        </div>

        <div class="summary-row">
            <span>Seats</span>
            <strong>${selectedSeats.map(escapeHTML).join(", ")}</strong>
        </div>

        <div class="summary-row">
            <span>Ticket Fare</span>
            <strong>${formatCurrency(fare.subtotal)}</strong>
        </div>

        <div class="summary-row">
            <span>GST (5%)</span>
            <strong>${formatCurrency(fare.gst)}</strong>
        </div>

        <div class="summary-row summary-total">
            <span>Total Amount</span>
            <strong>${formatCurrency(fare.total)}</strong>
        </div>

    `;

}


/* ================= SUBMIT PASSENGER DETAILS ================= */

function submitPassenger(event) {

    event.preventDefault();


    const phone = $("passengerPhone").value.trim();

    const email = $("email").value.trim();


    if (!/^[0-9]{10}$/.test(phone)) {

        alert("Please enter a valid 10-digit mobile number.");

        $("passengerPhone").focus();

        return;

    }


    passengers = [];


    for (let index = 0; index < selectedSeats.length; index++) {

        const name = $(`passengerName${index}`).value.trim();

        const age = Number($(`passengerAge${index}`).value);


        if (name.length < 2) {

            alert(`Please enter a valid name for Passenger ${index + 1}.`);

            $(`passengerName${index}`).focus();

            return;

        }


        if (!Number.isInteger(age) || age < 1 || age > 120) {

            alert(`Please enter a valid age for Passenger ${index + 1}.`);

            $(`passengerAge${index}`).focus();

            return;

        }


        passengers.push({
            name,
            age,
            seat: selectedSeats[index]
        });

    }


    renderFareSummary("paymentSummary");

    showView("payment");

}


/* ================= CONFIRM BOOKING ================= */

function confirmBooking() {

    if (!selectedBus || selectedSeats.length === 0 || passengers.length === 0) {

        alert("Please complete your booking details first.");

        return;

    }


    const button = $("confirmPayment");

    button.disabled = true;

    button.innerHTML = `
        <span class="spinner-border spinner-border-sm me-2"></span>
        Processing...
    `;


    const phone = $("passengerPhone").value.trim();

    const email = $("email").value.trim();

    const fare = calculateFare();


    const booking = {

        bookingId: "BG" + Date.now().toString().slice(-9),

        busId: selectedBus.id,

        busName: selectedBus.name,

        busType: selectedBus.type,

        from: searchDetails.from,

        to: searchDetails.to,

        date: searchDetails.date,

        depart: selectedBus.depart,

        arrive: selectedBus.arrive,

        duration: selectedBus.duration,

        seats: [...selectedSeats],

        passengers: passengers.map(passenger => ({ ...passenger })),

        phone,

        email,

        subtotal: fare.subtotal,

        gst: fare.gst,

        total: fare.total,

        status: "Confirmed",

        bookedAt: new Date().toISOString()

    };


    try {

        const bookings = getBookings();

        bookings.unshift(booking);

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(bookings)
        );


        currentBooking = booking;


        renderTicket();

        showView("confirmation");

    }

    catch (error) {

        console.error("Booking storage error:", error);

        alert("Unable to save your booking. Please check your browser storage.");

    }

    finally {

        button.disabled = false;

        button.innerHTML = `
            <i class="bi bi-shield-lock me-2"></i>
            Confirm Booking
        `;

    }

}


/* ================= GENERATE TICKET ================= */

function renderTicket() {

    const ticket = $("ticket");

    if (!ticket || !currentBooking) return;


    const booking = currentBooking;


    ticket.className = "ticket";


    ticket.innerHTML = `

        <div class="ticket-header">

            <div class="d-flex justify-content-between align-items-center flex-wrap gap-3">

                <div>
                    <h4>
                        <i class="bi bi-bus-front-fill me-2"></i>
                        BusGo
                    </h4>

                    <p>Your journey, our priority.</p>
                </div>

                <div class="text-end">
                    <small>BOOKING ID</small>
                    <h5>${escapeHTML(booking.bookingId)}</h5>
                </div>

            </div>

        </div>


        <div class="ticket-body">

            <div class="ticket-route">

                <div>
                    <span>FROM</span>
                    <h3>${escapeHTML(booking.from)}</h3>
                    <strong>${escapeHTML(booking.depart)}</strong>
                </div>


                <div class="text-center">
                    <i class="bi bi-arrow-right fs-3 text-warning"></i>
                    <br>
                    <span>${escapeHTML(booking.duration)}</span>
                </div>


                <div class="text-end">
                    <span>TO</span>
                    <h3>${escapeHTML(booking.to)}</h3>
                    <strong>${escapeHTML(booking.arrive)}</strong>
                </div>

            </div>


            <div class="ticket-detail-grid">

                <div class="ticket-detail">
                    <small>JOURNEY DATE</small>
                    <strong>${formatDate(booking.date)}</strong>
                </div>

                <div class="ticket-detail">
                    <small>BUS NAME</small>
                    <strong>${escapeHTML(booking.busName)}</strong>
                </div>

                <div class="ticket-detail">
                    <small>BUS TYPE</small>
                    <strong>${escapeHTML(booking.busType)}</strong>
                </div>

                <div class="ticket-detail">
                    <small>SEAT NUMBERS</small>
                    <strong>${booking.seats.map(escapeHTML).join(", ")}</strong>
                </div>

                <div class="ticket-detail">
                    <small>CONTACT NUMBER</small>
                    <strong>${escapeHTML(booking.phone)}</strong>
                </div>

                <div class="ticket-detail">
                    <small>EMAIL ADDRESS</small>
                    <strong>${escapeHTML(booking.email || "Not provided")}</strong>
                </div>

            </div>


            <hr class="my-4">


            <h6 class="mb-3">Passenger Information</h6>

            ${booking.passengers.map(passenger => `

                <div class="summary-row">

                    <span>${escapeHTML(passenger.name)} (${passenger.age} years)</span>

                    <strong>Seat ${escapeHTML(passenger.seat)}</strong>

                </div>

            `).join("")}


            <div class="summary-row">
                <span>Ticket Fare</span>
                <strong>${formatCurrency(booking.subtotal)}</strong>
            </div>

            <div class="summary-row">
                <span>GST (5%)</span>
                <strong>${formatCurrency(booking.gst)}</strong>
            </div>


            <div class="ticket-total">

                <span>Total Paid (Demo)</span>

                <strong>${formatCurrency(booking.total)}</strong>

            </div>


            <div class="text-center mt-4">

                <span class="booking-status">
                    <i class="bi bi-check-circle-fill me-1"></i>
                    ${escapeHTML(booking.status)}
                </span>

                <p class="small text-muted mt-3 mb-0">
                    Thank you for choosing BusGo.
                    Have a safe journey!
                </p>

            </div>

        </div>

    `;

}


/* ================= GET SAVED BOOKINGS ================= */

function getBookings() {

    try {

        const savedBookings = localStorage.getItem(STORAGE_KEY);

        return savedBookings ? JSON.parse(savedBookings) : [];

    }

    catch (error) {

        console.error("Unable to read bookings:", error);

        return [];

    }

}


/* ================= MY BOOKINGS ================= */

function renderBookings() {

    const bookingList = $("bookingList");

    if (!bookingList) return;


    const bookings = getBookings();


    if (bookings.length === 0) {

        bookingList.innerHTML = `

            <div class="empty-state">

                <i class="bi bi-ticket-perforated"></i>

                <h5>No Bookings Yet</h5>

                <p>Your confirmed bus bookings will appear here.</p>

                <button class="btn btn-primary-custom mt-3"
                    onclick="showView('home')">

                    Book Your First Journey

                </button>

            </div>

        `;

        return;

    }


    bookingList.innerHTML = bookings.map(booking => `

        <div class="booking-history-card">

            <div>

                <h5>
                    ${escapeHTML(booking.from)}
                    <i class="bi bi-arrow-right mx-2 text-warning"></i>
                    ${escapeHTML(booking.to)}
                </h5>

                <p>
                    <i class="bi bi-calendar3 me-2"></i>
                    ${formatDate(booking.date)}
                </p>

                <p>
                    <i class="bi bi-bus-front me-2"></i>
                    ${escapeHTML(booking.busName)}
                </p>

                <p>
                    <i class="bi bi-ticket-perforated me-2"></i>
                    Booking ID: ${escapeHTML(booking.bookingId)}
                </p>

            </div>


            <div class="text-md-end">

                <span class="booking-status">
                    ${escapeHTML(booking.status)}
                </span>

                <h5 class="mt-3">
                    ${formatCurrency(booking.total)}
                </h5>

                <button class="btn btn-outline-primary btn-sm mt-2"
                    onclick="viewBooking('${escapeHTML(booking.bookingId)}')">

                    View Ticket

                    <i class="bi bi-arrow-right ms-1"></i>

                </button>

            </div>

        </div>

    `).join("");

}


/* ================= VIEW PREVIOUS BOOKING ================= */

function viewBooking(bookingId) {

    const booking = getBookings().find(
        item => item.bookingId === bookingId
    );


    if (!booking) {

        alert("Booking not found.");

        return;

    }


    currentBooking = booking;

    renderTicket();

    showView("confirmation");

}


/* ================= NEW BOOKING ================= */

function newBooking() {

    selectedBus = null;

    selectedSeats = [];

    passengers = [];

    currentBooking = null;


    if ($("searchForm")) {

        $("searchForm").reset();

        $("travelDate").value = getCurrentDate();

        $("travelDate").min = getCurrentDate();

    }


    showView("home");


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* ================= START APPLICATION ================= */

document.addEventListener("DOMContentLoaded", init);
