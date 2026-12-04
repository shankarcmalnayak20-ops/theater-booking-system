const API = "/api/v1/theatre-bookings";
const RUPEE = "\u20B9";

const form = document.getElementById("bookingFormElement");
const tableBody = document.getElementById("bookingTableBody");
const message = document.getElementById("message");

let editingId = null;
let allBookings = [];
let selectedSeats = [];
let pendingDeleteId = null;

// Theatre layout: rows A-H, 10 seats in each row
const SEAT_ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const SEATS_PER_ROW = 10;

const NEW_OPTION = "__new__";

function showMessage(text, type = "success") {
    message.textContent = text;
    message.className = `alert alert-${type}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    if (!response.ok) {
        const errorText = await response.text();
        let friendly = errorText;
        try {
            const json = JSON.parse(errorText);
            friendly = json.message || json.error || errorText;
        } catch (e) { /* plain text */ }
        throw new Error(friendly || `Request failed: ${response.status}`);
    }

    if (response.status === 204) return null;

    return response.json();
}

function populateDropdown(id, values, placeholder, includeNew = false) {
    const select = document.getElementById(id);
    const currentValue = select.value;

    const uniqueValues = [...new Set(
        values.filter(value => value != null && String(value).trim() !== "")
    )].sort();

    select.innerHTML = `<option value="">${placeholder}</option>`;

    uniqueValues.forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        select.appendChild(option);
    });

    if (includeNew) {
        const option = document.createElement("option");
        option.value = NEW_OPTION;
        option.textContent = "+ Add New";
        select.appendChild(option);
    }

    if ([...select.options].some(option => option.value === currentValue)) {
        select.value = currentValue;
    }
}

function updateDropdowns(bookings) {
    const customers = bookings.map(b => b.customerName);
    const movies = bookings.map(b => b.movieName);

    populateDropdown("customerName", customers, "Select Customer", true);
    populateDropdown("movieName", movies, "Select Movie", true);

    populateDropdown("reportCustomer", customers, "Select Customer");
    populateDropdown("reportMovie", movies, "Select Movie");
}

function handleNewOption(selectId, inputId) {
    const select = document.getElementById(selectId);
    const input = document.getElementById(inputId);

    if (select.value === NEW_OPTION) {
        input.classList.remove("d-none");
        input.required = true;
        input.focus();
    } else {
        input.classList.add("d-none");
        input.required = false;
        input.value = "";
    }
}

async function loadBookings() {
    try {
        const bookings = await apiRequest(API);

        allBookings = bookings;
        displayBookings(bookings);
        updateDropdowns(bookings);

        document.getElementById("totalBookings").textContent =
            bookings.length;

    } catch (error) {
        tableBody.innerHTML =
            '<tr><td colspan="9">Unable to load bookings.</td></tr>';

        showMessage(error.message, "danger");
    }
}

function displayBookings(bookings) {
    if (!bookings.length) {
        tableBody.innerHTML =
            '<tr><td colspan="9">No bookings found.</td></tr>';
        return;
    }

    tableBody.innerHTML = bookings.map(b => `
        <tr>
            <td>${escapeHTML(b.bookingId)}</td>
            <td>${escapeHTML(b.customerName)}</td>
            <td>${escapeHTML(b.movieName)}</td>
            <td>${escapeHTML(b.showDate)}</td>
            <td>${escapeHTML(b.showTime)}</td>
            <td>${escapeHTML(b.seatsBooked)}</td>
            <td>${escapeHTML((b.seatNumbers || "-").split(",").join(", "))}</td>
            <td>${RUPEE}${Number(b.totalAmount).toFixed(2)}</td>
            <td class="text-nowrap">
                <button class="btn btn-info btn-sm"
                    onclick="viewTicket(${Number(b.bookingId)})">
                    Ticket
                </button>

                <button class="btn btn-warning btn-sm"
                    onclick="editBooking(${Number(b.bookingId)})">
                    Edit
                </button>

                <button class="btn btn-danger btn-sm"
                    onclick="deleteBooking(${Number(b.bookingId)})">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

function clearForm() {
    form.reset();
    editingId = null;

    document.getElementById("bookingId").value = "";
    document.getElementById("formTitle").textContent = "Add New Booking";
    document.getElementById("submitButton").textContent = "Add Booking";
    document.getElementById("totalAmount").value = RUPEE + "0.00";

    selectedSeats = [];
    updateSeatDisplay();

    document.getElementById("newCustomerName").classList.add("d-none");
    document.getElementById("newMovieName").classList.add("d-none");

    document.getElementById("newCustomerName").required = false;
    document.getElementById("newMovieName").required = false;

    document.getElementById("newCustomerName").value = "";
    document.getElementById("newMovieName").value = "";
}

// Calculate estimated amount when seats change
document.getElementById("seatsBooked").addEventListener("change", function () {
    const seats = Number(this.value);
    const amount = seats > 0 ? seats * 150 : 0;

    document.getElementById("totalAmount").value =
        RUPEE + amount.toFixed(2);

    // Seat count changed -> chosen seats must be picked again
    if (selectedSeats.length !== seats) {
        selectedSeats = [];
        updateSeatDisplay();
    }
});

// Movie / date / time change -> available seats are different, so pick again
["movieName", "newMovieName", "showDate", "showTime"].forEach(id => {
    document.getElementById(id).addEventListener("change", () => {
        selectedSeats = [];
        updateSeatDisplay();
    });
});

document.getElementById("customerName").addEventListener("change", () => {
    handleNewOption("customerName", "newCustomerName");
});

document.getElementById("movieName").addEventListener("change", () => {
    handleNewOption("movieName", "newMovieName");
});

// Add or update booking
form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const customerChoice = document.getElementById("customerName").value;
    const movieChoice = document.getElementById("movieName").value;

    const customerName = customerChoice === NEW_OPTION
        ? document.getElementById("newCustomerName").value.trim()
        : customerChoice;

    const movieName = movieChoice === NEW_OPTION
        ? document.getElementById("newMovieName").value.trim()
        : movieChoice;

    const booking = {
        customerName: customerName,
        movieName: movieName,
        showDate: document.getElementById("showDate").value,
        showTime: document.getElementById("showTime").value,
        seatsBooked: Number(document.getElementById("seatsBooked").value),
        seatNumbers: selectedSeats.join(",")
    };

    if (booking.seatsBooked >= 1 && selectedSeats.length !== booking.seatsBooked) {
        showMessage(`Please choose exactly ${booking.seatsBooked} seat(s) using the Choose Seats button.`, "danger");
        return;
    }

    if (!booking.customerName || !booking.movieName ||
        !booking.showDate || !booking.showTime ||
        booking.seatsBooked < 1) {

        showMessage("Please enter all valid booking details.", "danger");
        return;
    }

    try {
        let saved;
        let wasEdit = editingId !== null;

        if (!wasEdit) {
            saved = await apiRequest(API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(booking)
            });

            showMessage("Booking added successfully!", "success");

        } else {
            saved = await apiRequest(`${API}/${editingId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(booking)
            });

            showMessage("Booking updated successfully!", "success");
        }

        clearForm();
        await loadBookings();

        // Generate the ticket picture
        showTicket(saved, wasEdit ? "updated" : "new");

    } catch (error) {
        showMessage(error.message, "danger");
    }
});

// Get booking details and fill the form
async function editBooking(id) {
    try {
        const booking = await apiRequest(`${API}/${id}`);

        editingId = id;

        updateDropdowns(allBookings);

        const customerSelect = document.getElementById("customerName");
        const movieSelect = document.getElementById("movieName");
        const timeSelect = document.getElementById("showTime");

        function ensureOption(select, value, label = value) {
            if (![...select.options].some(option => option.value === value)) {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = label;
                select.insertBefore(option, select.options[select.options.length - 1] || null);
            }
        }

        ensureOption(customerSelect, booking.customerName);
        ensureOption(movieSelect, booking.movieName);
        ensureOption(timeSelect, booking.showTime);

        customerSelect.value = booking.customerName;
        movieSelect.value = booking.movieName;

        document.getElementById("newCustomerName").classList.add("d-none");
        document.getElementById("newMovieName").classList.add("d-none");
        document.getElementById("newCustomerName").required = false;
        document.getElementById("newMovieName").required = false;

        document.getElementById("bookingId").value = id;
        document.getElementById("showDate").value = booking.showDate;
        timeSelect.value = booking.showTime;
        document.getElementById("seatsBooked").value = booking.seatsBooked;

        // Existing seats are loaded; click Choose Seats to move to other rows
        selectedSeats = booking.seatNumbers ? booking.seatNumbers.split(",") : [];
        updateSeatDisplay();

        document.getElementById("totalAmount").value =
            RUPEE + Number(booking.totalAmount).toFixed(2);

        document.getElementById("formTitle").textContent =
            "Update Booking #" + id;

        document.getElementById("submitButton").textContent =
            "Update Booking";

        document.getElementById("bookingForm").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

// Delete: first show the ticket in a small popup and ask for confirmation
async function deleteBooking(id) {
    try {
        const booking = await apiRequest(`${API}/${id}`);
        pendingDeleteId = id;

        drawTicket(document.getElementById("deleteCanvas"), booking, false);
        bootstrap.Modal.getOrCreateInstance(document.getElementById("deleteModal")).show();

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

document.getElementById("confirmDeleteButton").addEventListener("click", async () => {
    const id = pendingDeleteId;
    if (id === null) return;

    try {
        const booking = await apiRequest(`${API}/${id}`);
        await apiRequest(`${API}/${id}`, { method: "DELETE" });

        pendingDeleteId = null;

        if (editingId === id) {
            clearForm();
        }

        await loadBookings();
        showMessage("Booking deleted successfully!", "success");

        // Open the cancelled ticket only after the delete popup is fully closed
        const deleteEl = document.getElementById("deleteModal");
        deleteEl.addEventListener("hidden.bs.modal", () => showTicket(booking, "deleted"), { once: true });
        bootstrap.Modal.getOrCreateInstance(deleteEl).hide();

    } catch (error) {
        showMessage(error.message, "danger");
    }
});

async function viewTicket(id) {
    try {
        showTicket(await apiRequest(`${API}/${id}`), "view");
    } catch (error) {
        showMessage(error.message, "danger");
    }
}

// =====================================================
//                SEAT SELECTION POPUP
// =====================================================
function currentMovieName() {
    const choice = document.getElementById("movieName").value;
    return choice === NEW_OPTION
        ? document.getElementById("newMovieName").value.trim()
        : choice;
}

function updateSeatDisplay() {
    document.getElementById("seatNumbersDisplay").value = selectedSeats.join(", ");
}

function formatTime(t) {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

function formatDate(d) {
    if (!d) return "";
    const [y, m, day] = String(d).split("-").map(Number);
    return `${String(day).padStart(2, "0")} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m - 1]} ${y}`;
}

let pickerSelection = [];
let pickerLimit = 0;
let pickerTaken = [];


document.getElementById("chooseSeatsButton").addEventListener("click", async () => {

    const movie = currentMovieName();
    const date = document.getElementById("showDate").value;
    const time = document.getElementById("showTime").value;
    const count = Number(document.getElementById("seatsBooked").value);

    if (!movie || !date || !time || count < 1) {
        showMessage("First select Movie, Show Date, Show Time and Number of Seats.", "warning");
        return;
    }

    pickerLimit = count;
	document.getElementById("chooseSeatsButton").addEventListener("click", async () => {

	    const movie = currentMovieName();
	    const date = document.getElementById("showDate").value;
	    const time = document.getElementById("showTime").value;
	    const count = Number(document.getElementById("seatsBooked").value);

	    if (!movie || !date || !time || count < 1) {
	        showMessage(
	            "First select Movie, Show Date, Show Time and Number of Seats.",
	            "warning"
	        );
	        return;
	    }

	    const chooseButton = document.getElementById("chooseSeatsButton");
	    const originalText = chooseButton.textContent;

	    if (!window.bootstrap || !bootstrap.Modal) {
	        showMessage("Bootstrap is not loaded.", "danger");
	        return;
	    }

	    pickerLimit = count;
	    pickerTaken = [];
	    pickerSelection = selectedSeats.slice(0, count);

	    document.getElementById("seatShowInfo").textContent =
	        `${movie} | ${formatDate(date)} | ${formatTime(time)} | Select ${count} seat(s)`;

	    chooseButton.disabled = true;
	    chooseButton.textContent = "Checking Seats...";

	    try {
	        let url = `${API}/seats/taken?movieName=${encodeURIComponent(movie)}`
	            + `&showDate=${encodeURIComponent(date)}`
	            + `&showTime=${encodeURIComponent(time)}`;

	        if (editingId !== null) {
	            url += `&excludeBookingId=${editingId}`;
	        }

	        const takenSeats = await apiRequest(url);

	        if (!Array.isArray(takenSeats)) {
	            throw new Error("Invalid seat availability response.");
	        }

	        pickerTaken = takenSeats;

	        pickerSelection = pickerSelection.filter(
	            seat => !pickerTaken.includes(seat)
	        );

	        renderSeatGrid();

	        bootstrap.Modal
	            .getOrCreateInstance(document.getElementById("seatModal"))
	            .show();

	    } catch (error) {
	        console.error("Seat availability error:", error);
	        showMessage(
	            "Could not check booked seats. Please try again.",
	            "warning"
	        );
	    } finally {
	        chooseButton.disabled = false;
	        chooseButton.textContent = originalText;
	    }

	});

    pickerTaken = [];
    pickerSelection = selectedSeats.slice(0, count);

    document.getElementById("seatShowInfo").textContent =
        `${movie} | ${formatDate(date)} | ${formatTime(time)} | Select ${count} seat(s)`;

    renderSeatGrid();

    const modalElement = document.getElementById("seatModal");

    if (!window.bootstrap || !bootstrap.Modal) {
        showMessage("Bootstrap is not loaded.", "danger");
        return;
    }

    bootstrap.Modal.getOrCreateInstance(modalElement).show();

    try {
        let url = `${API}/seats/taken?movieName=${encodeURIComponent(movie)}`
            + `&showDate=${encodeURIComponent(date)}`
            + `&showTime=${encodeURIComponent(time)}`;

        if (editingId !== null) {
            url += `&excludeBookingId=${editingId}`;
        }

        pickerTaken = await apiRequest(url);

        pickerSelection = pickerSelection.filter(
            seat => !pickerTaken.includes(seat)
        );

        renderSeatGrid();

    } catch (error) {
        console.error(error);
        showMessage("Could not check booked seats. Please try again.", "warning");
    }

});


function renderSeatGrid() {
    const grid = document.getElementById("seatGrid");
    grid.innerHTML = "";

    SEAT_ROWS.forEach(row => {
        const rowDiv = document.createElement("div");
        rowDiv.className = "seat-row";
        rowDiv.innerHTML = `<span class="seat-row-label">${row}</span>`;

        for (let n = 1; n <= SEATS_PER_ROW; n++) {
            const seatId = row + n;
            const button = document.createElement("button");
            button.type = "button";
            button.className = "seat";
            button.textContent = n;
            button.title = seatId;

            if (pickerTaken.includes(seatId)) {
                button.classList.add("booked");
                button.disabled = true;
            } else if (pickerSelection.includes(seatId)) {
                button.classList.add("selected");
            }

            button.addEventListener("click", () => toggleSeat(seatId));
            rowDiv.appendChild(button);

            if (n === SEATS_PER_ROW / 2) {
                const aisle = document.createElement("span");
                aisle.className = "seat-aisle";
                rowDiv.appendChild(aisle);
            }
        }

        rowDiv.insertAdjacentHTML("beforeend", `<span class="seat-row-label">${row}</span>`);
        grid.appendChild(rowDiv);
    });

    updatePickerFooter();
}

function toggleSeat(seatId) {
    if (pickerSelection.includes(seatId)) {
        pickerSelection = pickerSelection.filter(seat => seat !== seatId);
    } else {
        if (pickerSelection.length >= pickerLimit) {
            document.getElementById("seatSelectedText").textContent =
                `You can select only ${pickerLimit} seat(s). Click a selected seat to remove it.`;
            return;
        }
        pickerSelection.push(seatId);
    }
    renderSeatGrid();
}

function updatePickerFooter() {
    const sorted = sortSeats(pickerSelection);
    document.getElementById("seatCounter").textContent =
        `Selected: ${pickerSelection.length} / ${pickerLimit}`;
    document.getElementById("seatSelectedText").textContent = sorted.join(", ");
    document.getElementById("confirmSeatsButton").disabled = pickerSelection.length !== pickerLimit;
}

function sortSeats(seats) {
    return [...seats].sort((a, b) =>
        a[0].localeCompare(b[0]) || Number(a.slice(1)) - Number(b.slice(1)));
}

document.getElementById("confirmSeatsButton").addEventListener("click", () => {
    selectedSeats = sortSeats(pickerSelection);
    updateSeatDisplay();
    bootstrap.Modal.getOrCreateInstance(document.getElementById("seatModal")).hide();
});

// =====================================================
//                 TICKET PICTURE (canvas)
// =====================================================
function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function fitText(ctx, text, maxWidth, startSize, weight = "bold") {
    let size = startSize;
    do {
        ctx.font = `${weight} ${size}px Arial, sans-serif`;
        size -= 1;
    } while (ctx.measureText(text).width > maxWidth && size > 10);
}

function drawTicket(canvas, b, cancelled) {
    const W = 760, H = 320, scale = 2;
    canvas.width = W * scale;
    canvas.height = H * scale;
    canvas.style.width = "100%";
    canvas.style.maxWidth = W + "px";

    const ctx = canvas.getContext("2d");
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Ticket body
    const grad = ctx.createLinearGradient(0, 0, W, H);
    if (cancelled) { grad.addColorStop(0, "#5c5f66"); grad.addColorStop(1, "#33363c"); }
    else           { grad.addColorStop(0, "#1b1f3b"); grad.addColorStop(1, "#3a2a6b"); }
    roundRectPath(ctx, 0, 0, W, H, 18);
    ctx.fillStyle = grad;
    ctx.fill();

    // Gold border line
    roundRectPath(ctx, 8, 8, W - 16, H - 16, 12);
    ctx.strokeStyle = cancelled ? "#9aa0a6" : "#f5c542";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Perforation + notches
    const stubX = 560;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(stubX, 22); ctx.lineTo(stubX, H - 22);
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.setLineDash([]);

    ctx.globalCompositeOperation = "destination-out";
    [0, H].forEach(y => { ctx.beginPath(); ctx.arc(stubX, y, 14, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalCompositeOperation = "source-over";

    const gold = cancelled ? "#cfd2d6" : "#f5c542";
    const label = "#aeb4d6";

    // Header
    ctx.fillStyle = gold;
    ctx.font = "bold 14px Arial, sans-serif";
    ctx.fillText("CINEMA BOOKING  |  ADMIT " + b.seatsBooked, 34, 44);

    // Movie name
    ctx.fillStyle = "#ffffff";
    fitText(ctx, String(b.movieName).toUpperCase(), 500, 34);
    ctx.fillText(String(b.movieName).toUpperCase(), 34, 92);

    // Details
    function field(titleText, value, x, y, maxW) {
        ctx.fillStyle = label;
        ctx.font = "11px Arial, sans-serif";
        ctx.fillText(titleText, x, y);
        ctx.fillStyle = "#ffffff";
        fitText(ctx, String(value), maxW, 18);
        ctx.fillText(String(value), x, y + 22);
    }
    field("CUSTOMER", b.customerName, 34, 130, 230);
    field("DATE", formatDate(b.showDate), 290, 130, 120);
    field("TIME", formatTime(b.showTime), 430, 130, 110);

    // Seats (may be long)
    const seatText = (b.seatNumbers || "-").split(",").join(", ");
    ctx.fillStyle = label;
    ctx.font = "11px Arial, sans-serif";
    ctx.fillText("SEAT NUMBERS", 34, 200);
    ctx.fillStyle = gold;
    fitText(ctx, seatText, 500, 26);
    ctx.fillText(seatText, 34, 230);

    // Amount
    ctx.fillStyle = label;
    ctx.font = "11px Arial, sans-serif";
    ctx.fillText("TOTAL AMOUNT", 34, 268);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px Arial, sans-serif";
    ctx.fillText("Rs. " + Number(b.totalAmount).toFixed(2), 34, 294);

    // Stub
    ctx.textAlign = "center";
    ctx.fillStyle = label;
    ctx.font = "11px Arial, sans-serif";
    ctx.fillText("BOOKING ID", 660, 60);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 34px Arial, sans-serif";
    ctx.fillText("#" + b.bookingId, 660, 100);

    // Barcode (made from the booking id)
    let seed = Number(b.bookingId) * 9301 + 49297;
    let x = 595;
    ctx.fillStyle = cancelled ? "#9aa0a6" : "#ffffff";
    while (x < 725) {
        seed = (seed * 9301 + 49297) % 233280;
        const w = 1 + Math.floor((seed / 233280) * 4);
        ctx.fillRect(x, 130, w, 90);
        x += w + 2;
    }
    ctx.fillStyle = label;
    ctx.font = "11px Arial, sans-serif";
    ctx.fillText(String(b.bookingId).padStart(8, "0"), 660, 238);
    ctx.fillText(b.seatsBooked + " SEAT(S)", 660, 280);
    ctx.textAlign = "left";

    // Cancelled stamp
    if (cancelled) {
        ctx.save();
        ctx.translate(W / 2 - 30, H / 2 + 10);
        ctx.rotate(-0.28);
        ctx.strokeStyle = "#ff4d4f";
        ctx.fillStyle = "#ff4d4f";
        ctx.lineWidth = 5;
        roundRectPath(ctx, -175, -42, 350, 84, 10);
        ctx.stroke();
        ctx.font = "bold 52px Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("CANCELLED", 0, 18);
        ctx.restore();
    }
}

// mode: new | updated | deleted | view
function showTicket(booking, mode) {
    const titles = {
        new: ["Booking Confirmed - Your Ticket", "success", "Your ticket is ready. Download it or print it."],
        updated: ["Booking Updated - New Ticket", "info", "Your seats were changed. This is your new ticket."],
        deleted: ["Booking Deleted - Ticket Cancelled", "danger", "This booking was deleted and the seats are free again."],
        view: ["Ticket Details", "info", ""]
    };
    const [title, color, note] = titles[mode];

    document.getElementById("ticketTitle").textContent = title;
    document.getElementById("ticketHeader").className = "modal-header " + color;
    document.getElementById("ticketNote").textContent = note;

    drawTicket(document.getElementById("ticketCanvas"), booking, mode === "deleted");

    const canvas = document.getElementById("ticketCanvas");
    canvas.dataset.name = `ticket-${booking.bookingId}${mode === "deleted" ? "-cancelled" : ""}.png`;

    bootstrap.Modal.getOrCreateInstance(document.getElementById("ticketModal")).show();
}

document.getElementById("downloadTicketButton").addEventListener("click", () => {
    const canvas = document.getElementById("ticketCanvas");
    const link = document.createElement("a");
    link.download = canvas.dataset.name || "ticket.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
});

document.getElementById("printTicketButton").addEventListener("click", () => window.print());

// Report search
async function searchReport(type, value) {
    if (!value) {
        showMessage("Please select a value to search.", "warning");
        return;
    }

    try {
        const parameter = type === "date" ? "showDate"
            : type === "movie" ? "movieName" : "customerName";

        const bookings = await apiRequest(
            `${API}/reports/${type}?${parameter}=${encodeURIComponent(value)}`
        );

        displayBookings(bookings);

        document.getElementById("totalBookings").textContent =
            bookings.length;

        showMessage("Report loaded successfully.", "success");

        document.getElementById("bookingList").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

// Button events
document.getElementById("clearButton").addEventListener("click", clearForm);

document.getElementById("refreshButton").addEventListener("click", loadBookings);

document.getElementById("dateReportButton").addEventListener("click", () => {
    searchReport("date", document.getElementById("reportDate").value);
});

document.getElementById("movieReportButton").addEventListener("click", () => {
    searchReport("movie", document.getElementById("reportMovie").value);
});

document.getElementById("customerReportButton").addEventListener("click", () => {
    searchReport("customer", document.getElementById("reportCustomer").value);
});

document.getElementById("allReportsButton").addEventListener("click", async () => {

    // Clear all report filters
    document.getElementById("reportDate").value = "";
    document.getElementById("reportMovie").value = "";
    document.getElementById("reportCustomer").value = "";

    // Fetch and display all bookings
    await loadBookings();

    // Scroll to booking records
    document.getElementById("bookingList").scrollIntoView({
        behavior: "smooth"
    });

});

// Allow only letters and spaces in new customer name
document.getElementById("newCustomerName").addEventListener("input", function () {
    this.value = this.value.replace(/[^a-zA-Z ]/g, "");
});

// Load bookings when page opens (also fixes the starting rupee text)
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("totalAmount").value = RUPEE + "0.00";
    loadBookings();
});