
const API = "/api/v1/theatre-bookings";

const form = document.getElementById("bookingFormElement");
const tableBody = document.getElementById("bookingTableBody");
const message = document.getElementById("message");

let editingId = null;
let allBookings = [];

// ➡️ NEW: Special value for adding a new customer or movie
const NEW_OPTION = "__new__";

// Display success or error messages
function showMessage(text, type = "success") {
    message.textContent = text;
    message.className = `alert alert-${type}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Safely display text in the table
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Handle API responses
async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Request failed: ${response.status}`);
    }

    if (response.status === 204) return null;

    return response.json();
}

// ➡️ NEW: Add unique existing values to dropdowns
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

// ➡️ NEW: Populate customer, movie and search dropdowns
function updateDropdowns(bookings) {
    const customers = bookings.map(b => b.customerName);
    const movies = bookings.map(b => b.movieName);

    populateDropdown("customerName", customers, "Select Customer", true);
    populateDropdown("movieName", movies, "Select Movie", true);

    populateDropdown("reportCustomer", customers, "Select Customer");
    populateDropdown("reportMovie", movies, "Select Movie");
}

// ➡️ NEW: Show or hide new customer/movie input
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

// Load all bookings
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
            '<tr><td colspan="8">Unable to load bookings.</td></tr>';

        showMessage(error.message, "danger");
    }
}

// Display bookings in the table
function displayBookings(bookings) {
    if (!bookings.length) {
        tableBody.innerHTML =
            '<tr><td colspan="8">No bookings found.</td></tr>';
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
            <td>₹${Number(b.totalAmount).toFixed(2)}</td>
            <td>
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

// Clear the form
function clearForm() {
    form.reset();
    editingId = null;

    document.getElementById("bookingId").value = "";
    document.getElementById("formTitle").textContent = "Add New Booking";
    document.getElementById("submitButton").textContent = "Add Booking";
    document.getElementById("totalAmount").value = "₹0.00";

    // ➡️ NEW: Hide new-name inputs
    document.getElementById("newCustomerName").classList.add("d-none");
    document.getElementById("newMovieName").classList.add("d-none");

    document.getElementById("newCustomerName").required = false;
    document.getElementById("newMovieName").required = false;

    document.getElementById("newCustomerName").value = "";
    document.getElementById("newMovieName").value = "";
}

// ➡️ UPDATED: Calculate estimated amount when seats change
document.getElementById("seatsBooked").addEventListener("change", function () {
    const seats = Number(this.value);
    const amount = seats > 0 ? seats * 150 : 0;

    document.getElementById("totalAmount").value =
        "₹" + amount.toFixed(2);
});

// ➡️ NEW: Dropdown selection events
document.getElementById("customerName").addEventListener("change", () => {
    handleNewOption("customerName", "newCustomerName");
});

document.getElementById("movieName").addEventListener("change", () => {
    handleNewOption("movieName", "newMovieName");
});

// ➡️ UPDATED: Add or update booking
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
        seatsBooked: Number(document.getElementById("seatsBooked").value)
    };

    if (!booking.customerName || !booking.movieName ||
        !booking.showDate || !booking.showTime ||
        booking.seatsBooked < 1) {

        showMessage("Please enter all valid booking details.", "danger");
        return;
    }

    try {
        if (editingId === null) {
            await apiRequest(API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(booking)
            });

            showMessage("Booking added successfully!", "success");

        } else {
            await apiRequest(`${API}/${editingId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(booking)
            });

            showMessage("Booking updated successfully!", "success");
        }

        clearForm();
        await loadBookings();

    } catch (error) {
        showMessage(error.message, "danger");
    }
});

// ➡️ UPDATED: Get booking details and fill the form
async function editBooking(id) {
    try {
        const booking = await apiRequest(`${API}/${id}`);

        editingId = id;

        // ➡️ NEW: Ensure existing customer/movie values are selectable
        updateDropdowns(allBookings);

        const customerSelect = document.getElementById("customerName");
        const movieSelect = document.getElementById("movieName");
        const timeSelect = document.getElementById("showTime");

        // Add an option if the old value is not already present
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

        document.getElementById("totalAmount").value =
            "₹" + Number(booking.totalAmount).toFixed(2);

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

// ➡️ UPDATED: Delete booking with confirmation and success message
async function deleteBooking(id) {
    if (!confirm("Are you sure you want to delete booking #" + id + "?")) {
        return;
    }

    try {
        await apiRequest(`${API}/${id}`, { method: "DELETE" });

        if (editingId === id) {
            clearForm();
        }

        await loadBookings();
        showMessage("Booking deleted successfully!", "success");

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

// ➡️ UPDATED: Report search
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

document.getElementById("allReportsButton").addEventListener("click", () => {
    loadBookings();
});

// ➡️ UPDATED: Load bookings only once when page opens
document.addEventListener("DOMContentLoaded", loadBookings);
