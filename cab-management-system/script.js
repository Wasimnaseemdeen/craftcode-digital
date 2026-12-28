
// ==========================================
// CABFLOW - DATA
// ==========================================

const bookings = JSON.parse(localStorage.getItem("cabflowBookings")) || [];

let drivers = JSON.parse(localStorage.getItem("cabflowDrivers")) || [
    {
        id: 1,
        name: "Kasun Perera",
        phone: "+94 77 123 4567",
        licence: "B1234567",
        status: "Available"
    },
    {
        id: 2,
        name: "Nimal Silva",
        phone: "+94 71 234 5678",
        licence: "B2345678",
        status: "On Trip"
    },
    {
        id: 3,
        name: "Amal Fernando",
        phone: "+94 76 345 6789",
        licence: "B3456789",
        status: "Available"
    }
];


let vehicles = JSON.parse(localStorage.getItem("cabflowVehicles")) || [
    {
        id: 1,
        name: "Toyota Prius",
        registration: "CAB-1234",
        category: "Sedan",
        status: "Available"
    },
    {
        id: 2,
        name: "Suzuki Wagon R",
        registration: "CAB-5678",
        category: "Hatchback",
        status: "Available"
    },
    {
        id: 3,
        name: "Honda Vezel",
        registration: "CAB-9012",
        category: "SUV",
        status: "On Trip"
    }
];
 
let customers = JSON.parse(localStorage.getItem("cabflowCustomers")) || [
    {
        id: 1,
        name: "Kasun Perera",
        phone: "+94 77 123 4567"
    },

    {
        id: 2,
        name: "Nimal Silva",
        phone: "+94 71 234 5678"
    },
    
    {
        id:3,
        name: "Amal Fernando",
        phone: "+94 76 345 6789"
    }
];

// ==========================================
// HTML ELEMENTS
// ==========================================

const modal = document.getElementById("bookingModal");
const bookingForm = document.getElementById("bookingForm");

const driverModal = document.getElementById("driverModal");
const driverForm = document.getElementById("driverForm");

const dashboardNav = document.getElementById("dashboardNav");
const driversNav = document.getElementById("driversNav");


// ==========================================
// SAVE DATA
// ==========================================

function saveBookings() {
    localStorage.setItem("cabflowBookings", JSON.stringify(bookings));
}

function saveDrivers() {
    localStorage.setItem("cabflowDrivers", JSON.stringify(drivers));
}


// ==========================================
// SECURITY HELPER
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// ==========================================
// DASHBOARD
// ==========================================

function updateDashboard() {
    document.getElementById("totalBookings").textContent = bookings.length;

    document.getElementById("availableVehicles").textContent =
    vehicles.filter(vehicle => vehicle.status === "Available").length;

    document.getElementById("activeDrivers").textContent = drivers.length;

    const revenue = bookings
        .filter(booking => booking.status === "Completed")
        .reduce((total, booking) => total + Number(booking.fare || 0), 0);

    document.getElementById("totalRevenue").textContent =
        "₨" + revenue.toLocaleString("en-LK");

    renderAllBookings();
}


// ==========================================
// BOOKINGS
// ==========================================

function renderAllBookings() {
    const table = document.getElementById("allBookingsTable");
    const search = document.getElementById("bookingSearch").value.toLowerCase();
    const status = document.getElementById("bookingStatusFilter").value;

    const filtered = bookings.filter(booking => {
        const matchesSearch =
            String(booking.id).includes(search) ||
            booking.customer.toLowerCase().includes(search);

        const matchesStatus =
            status === "All" || booking.status === status;

        return matchesSearch && matchesStatus;
    });

    if (filtered.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    No matching bookings found.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = filtered.slice().reverse().map(booking => `
        <tr>
            <td>#${booking.id}</td>
            <td>${escapeHTML(booking.customer)}</td>
            <td>${escapeHTML(booking.pickup)}</td>
            <td>${escapeHTML(booking.destination)}</td>
            <td>${escapeHTML(booking.date)}</td>
            <td>₨${Number(booking.fare).toLocaleString("en-LK")}</td>
            <td>
                <span class="status-badge ${booking.status.toLowerCase()}">
                    ${escapeHTML(booking.status)}
                </span>
            </td>
            <td>
                ${booking.status === "Pending" ? `
                    <button class="action-btn complete-btn"
                        data-action="complete"
                        data-id="${booking.id}">
                        Complete
                    </button>

                    <button class="action-btn cancel-action-btn"
                        data-action="cancel"
                        data-id="${booking.id}">
                        Cancel
                    </button>
                ` : "—"}
            </td>
        </tr>
    `).join("");
}


// Open booking modal

function openModal() {
    modal.classList.add("show");
}

function closeModal() {
    modal.classList.remove("show");
    bookingForm.reset();
}

document.getElementById("addBookingBtn").addEventListener("click", openModal);

document.getElementById("closeBookingModal").addEventListener("click", closeModal);

document.getElementById("cancelBooking").addEventListener("click", closeModal);

modal.addEventListener("click", event => {
    if (event.target === modal) {
        closeModal();
    }
});


// Create booking

bookingForm.addEventListener("submit", event => {
    event.preventDefault();

    const customer = document.getElementById("customerName").value.trim();
    const pickup = document.getElementById("pickupLocation").value.trim();
    const destination = document.getElementById("destinationLocation").value.trim();
    const date = document.getElementById("bookingDate").value;
    const fare = Number(document.getElementById("bookingFare").value);

    if (
        !customer ||
        !pickup ||
        !destination ||
        !date ||
        !Number.isFinite(fare) ||
        fare < 0
    ) {
        alert("Please enter valid booking details.");
        return;
    }

    bookings.push({
        id: Date.now(),
        customer,
        pickup,
        destination,
        date,
        fare,
        status: "Pending"
    });

    saveBookings();
    updateDashboard();
    closeModal();

    alert("Booking created successfully!");
});


// Booking search and filter

document.getElementById("bookingSearch").addEventListener("input", renderAllBookings);

document.getElementById("bookingStatusFilter").addEventListener("change", renderAllBookings);


// Complete or cancel booking

document.getElementById("allBookingsTable").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const booking = bookings.find(item => item.id === id);

    if (!booking || booking.status !== "Pending") return;

    if (button.dataset.action === "complete") {
        booking.status = "Completed";
    } else if (button.dataset.action === "cancel") {
        booking.status = "Cancelled";
    }

    saveBookings();
    updateDashboard();
});


// ==========================================
// DRIVERS
// ==========================================

function renderDrivers() {
    const table = document.getElementById("driversTable");
    const search = document.getElementById("driverSearch").value.toLowerCase();

    const filtered = drivers.filter(driver =>
        driver.name.toLowerCase().includes(search) ||
        driver.phone.includes(search) ||
        driver.licence.toLowerCase().includes(search)
    );

    document.getElementById("driverTotal").textContent = drivers.length;

    document.getElementById("driverAvailable").textContent =
        drivers.filter(driver => driver.status === "Available").length;

    document.getElementById("driverOnTrip").textContent =
        drivers.filter(driver => driver.status === "On Trip").length;

    document.getElementById("activeDrivers").textContent = drivers.length;

    if (filtered.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    No drivers found.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = filtered.map(driver => `
        <tr>
            <td>${escapeHTML(driver.name)}</td>
            <td>${escapeHTML(driver.phone)}</td>
            <td>${escapeHTML(driver.licence)}</td>
            <td>${escapeHTML(driver.status)}</td>
            <td>
                <button class="action-btn cancel-action-btn"
                    data-delete-driver="${driver.id}">
                    Remove
                </button>
            </td>
        </tr>
    `).join("");
}


// Driver modal

function closeDriverModal() {
    driverModal.classList.remove("show");
    driverForm.reset();
}

document.getElementById("addDriverBtn").addEventListener("click", () => {
    driverModal.classList.add("show");
});

document.getElementById("closeDriverModal").addEventListener("click", closeDriverModal);

document.getElementById("cancelDriver").addEventListener("click", closeDriverModal);

driverModal.addEventListener("click", event => {
    if (event.target === driverModal) {
        closeDriverModal();
    }
});


// Register driver

driverForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("driverName").value.trim();
    const phone = document.getElementById("driverPhone").value.trim();
    const licence = document.getElementById("driverLicence").value.trim();
    const status = document.getElementById("driverStatus").value;

    if (!name || !phone || !licence) {
        alert("Please complete all driver details.");
        return;
    }

    drivers.push({
        id: Date.now(),
        name,
        phone,
        licence,
        status
    });

    saveDrivers();
    renderDrivers();
    updateDashboard();
    closeDriverModal();

    alert("Driver registered successfully!");
});


// Driver search

document.getElementById("driverSearch").addEventListener("input", renderDrivers);


// Remove driver

document.getElementById("driversTable").addEventListener("click", event => {
    const button = event.target.closest("[data-delete-driver]");

    if (!button) return;

    const id = Number(button.dataset.deleteDriver);

    if (!confirm("Are you sure you want to remove this driver?")) return;

    drivers = drivers.filter(driver => driver.id !== id);

    saveDrivers();
    renderDrivers();
    updateDashboard();
});

 // ==========================================
 // VEHICLE MANAGEMENT
 // ==========================================

function saveVehicles() {
    localStorage.setItem("cabflowVehicles", JSON.stringify(vehicles));
}

function renderVehicles() {
    const table = document.getElementById("vehiclesTable");
    const search = document.getElementById("vehicleSearch").value.toLowerCase();

    const filtered = vehicles.filter(vehicle =>
        vehicle.name.toLowerCase().includes(search) ||
        vehicle.registration.toLowerCase().includes(search) ||
        vehicle.category.toLowerCase().includes(search)
    );

    document.getElementById("vehicleTotal").textContent = vehicles.length;

    document.getElementById("vehicleAvailable").textContent =
        vehicles.filter(vehicle => vehicle.status === "Available").length;

    document.getElementById("vehicleOnTrip").textContent =
        vehicles.filter(vehicle => vehicle.status === "On Trip").length;

    document.getElementById("vehicleMaintenance").textContent =
        vehicles.filter(vehicle => vehicle.status === "Maintenance").length;

    if (filtered.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    No vehicles found.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = filtered.map(vehicle => `
        <tr>
            <td>${escapeHTML(vehicle.name)}</td>
            <td>${escapeHTML(vehicle.registration)}</td>
            <td>${escapeHTML(vehicle.category)}</td>
            <td>${escapeHTML(vehicle.status)}</td>
            <td>
                <button class="action-btn cancel-action-btn"
                    data-delete-vehicle="${vehicle.id}">
                    Remove
                </button>
            </td>
        </tr>
    `).join("");
}


// Vehicle modal

const vehicleModal = document.getElementById("vehicleModal");
const vehicleForm = document.getElementById("vehicleForm");

function closeVehicleModal() {
    vehicleModal.classList.remove("show");
    vehicleForm.reset();
}

document.getElementById("addVehicleBtn").addEventListener("click", () => {
    vehicleModal.classList.add("show");
});

document.getElementById("closeVehicleModal").addEventListener("click", closeVehicleModal);

document.getElementById("cancelVehicle").addEventListener("click", closeVehicleModal);

vehicleModal.addEventListener("click", event => {
    if (event.target === vehicleModal) {
        closeVehicleModal();
    }
});


// Register vehicle

vehicleForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("vehicleModel").value.trim();
    const registration = document.getElementById("vehicleRegistration").value.trim().toUpperCase();
    const category = document.getElementById("vehicleCategory").value;
    const status = document.getElementById("vehicleStatus").value;

    if (!name || !registration || !category || !status) {
        alert("Please complete all vehicle details.");
        return;
    }

    const duplicate = vehicles.some(vehicle =>
        vehicle.registration.toLowerCase() === registration.toLowerCase()
    );

    if (duplicate) {
        alert("This registration number is already registered.");
        return;
    }

    vehicles.push({
        id: Date.now(),
        name,
        registration,
        category,
        status
    });

    saveVehicles();
    renderVehicles();
    updateDashboard();
    closeVehicleModal();

    alert("Vehicle registered successfully!");
});


// Vehicle search

document.getElementById("vehicleSearch").addEventListener("input", renderVehicles);


// Remove vehicle

document.getElementById("vehiclesTable").addEventListener("click", event => {
    const button = event.target.closest("[data-delete-vehicle]");

    if (!button) return;

    const id = Number(button.dataset.deleteVehicle);

    if (!confirm("Are you sure you want to remove this vehicle?")) return;

    vehicles = vehicles.filter(vehicle => vehicle.id !== id);

    saveVehicles();
    renderVehicles();
    updateDashboard();
});
//CUSTOMER MANAGEMENT

function saveCustomers() {
    localStorage.setItem("cabflowCustomers", JSON.stringify(customers));
}


function renderCustomers() {
    const search = document.getElementById("customerSearch").value.toLowerCase();
    const table = document.getElementById("customersTable");

    const filteredCustomers = customers.filter(customer =>
        customer.name.toLowerCase().includes(search) ||
        customer.phone.toLowerCase().includes(search)
    );

    document.getElementById("customerTotal").textContent = customers.length;

    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);

    document.getElementById("customerNew").textContent =
        customers.filter(customer => customer.createdAt && customer.createdAt >= thirtyDaysAgo).length;

    table.innerHTML = filteredCustomers.map(customer => {
        const totalBookings = bookings.filter(booking =>
            booking.customer.toLowerCase() === customer.name.toLowerCase()
        ).length;

        return `
            <tr>
                <td>${escapeHTML(customer.name)}</td>
                <td>${escapeHTML(customer.phone)}</td>
                <td>${totalBookings}</td>
                <td>
                    <button class="cancel-btn delete-customer" data-id="${customer.id}">
                        Remove
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    document.querySelectorAll(".delete-customer").forEach(button => {
        button.addEventListener("click", () => {
            if (confirm("Are you sure you want to remove this customer?")) {
                customers = customers.filter(customer =>
                    customer.id !== Number(button.dataset.id)
                );

                saveCustomers();
                renderCustomers();
            }
        });
    });
}


// CUSTOMER FORM AND MODAL

const customerModal = document.getElementById("customerModal");
const customerForm = document.getElementById("customerForm");

document.getElementById("addCustomerBtn").addEventListener("click", () => {
    customerForm.reset();
    customerModal.classList.add("show");
});

function closeCustomerModal() {
    customerModal.classList.remove("show");
}

document.getElementById("closeCustomerModal").addEventListener("click", closeCustomerModal);
document.getElementById("cancelCustomer").addEventListener("click", closeCustomerModal);

customerForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("newCustomerName").value.trim();
    const phone = document.getElementById("newCustomerPhone").value.trim();

    if (!name || !phone) {
        alert("Please enter the customer name and phone number.");
        return;
    }

    const phoneExists = customers.some(customer => customer.phone === phone);

    if (phoneExists) {
        alert("A customer with this phone number already exists.");
        return;
    }

    customers.push({
        id: Date.now(),
        name,
        phone,
        createdAt: Date.now()
    });

    saveCustomers();
    renderCustomers();
    closeCustomerModal();
    customerForm.reset();

    alert("Customer added successfully!");
});

document.getElementById("customerSearch").addEventListener("input", renderCustomers);


// REPORTS & ANALYTICS

function renderReports() {
    const completed = bookings.filter(booking => booking.status === "Completed");
    const pending = bookings.filter(booking => booking.status === "Pending");
    const cancelled = bookings.filter(booking => booking.status === "Cancelled");

    const revenue = completed.reduce((total, booking) =>
        total + Number(booking.fare || 0), 0
    );

    document.getElementById("reportRevenue").textContent =
        "Rs. " + revenue.toLocaleString();

    document.getElementById("reportCompleted").textContent = completed.length;
    document.getElementById("reportPending").textContent = pending.length;
    document.getElementById("reportCancelled").textContent = cancelled.length;

    document.getElementById("reportBookingsTable").innerHTML = `
        <tr><td>Completed</td><td>${completed.length}</td></tr>
        <tr><td>Pending</td><td>${pending.length}</td></tr>
        <tr><td>Cancelled</td><td>${cancelled.length}</td></tr>
    `;

    document.getElementById("reportVehiclesTable").innerHTML =
        vehicles.map(vehicle => `
            <tr>
                <td>${escapeHTML(vehicle.name)}</td>
                <td>${escapeHTML(vehicle.registration)}</td>
                <td>${escapeHTML(vehicle.status)}</td>
            </tr>
        `).join("");

    document.getElementById("reportDriversTable").innerHTML =
        drivers.map(driver => `
            <tr>
                <td>${escapeHTML(driver.name)}</td>
                <td>${escapeHTML(driver.phone)}</td>
                <td>${escapeHTML(driver.status)}</td>
            </tr>
        `).join("");
}

// ==========================================
// PAGE NAVIGATION
// ==========================================


 // ==========================================
 // PAGE NAVIGATION
 // ==========================================

const dashboardElements = [
    document.querySelector(".topbar"),
    document.querySelector(".dashboard-intro"),
    document.querySelector(".stats-grid"),
    document.getElementById("bookingsSection")
];

const driversSection = document.getElementById("driversSection");
const vehiclesSection = document.getElementById("vehiclesSection");
const vehiclesNav = document.getElementById("vehiclesNav");

const customersSection = document.getElementById("customersSection");
const customersNav = document.getElementById("customersNav");
const reportsSection =document.getElementById("reportsSection");
const reportsNav =document.getElementById("reportsNav");


function showDashboardPage() {
    dashboardElements.forEach(element => element.hidden = false);

    driversSection.hidden = true;
    vehiclesSection.hidden = true;
    customersSection.hidden = true;
    reportsSection.hidden = true;

    dashboardNav.classList.add("active");
    driversNav.classList.remove("active");
    vehiclesNav.classList.remove("active");
    customersNav.classList.remove("active");
    reportsNav.classList.remove("active");
}




function showDriversPage() {
    dashboardElements.forEach(element => element.hidden = true);

    driversSection.hidden = false;
    vehiclesSection.hidden = true;
    customersSection.hidden = true;
    reportsSection.hidden = true;

    renderDrivers();

    dashboardNav.classList.remove("active");
    driversNav.classList.add("active");
    vehiclesNav.classList.remove("active");
    customersNav.classList.remove("active");
    reportsNav.classList.remove("active");
}





function showVehiclesPage() {
    dashboardElements.forEach(element => element.hidden = true);

    driversSection.hidden = true;
    vehiclesSection.hidden = false;
    customersSection.hidden = true;
    reportsSection.hidden = true;

    renderVehicles();

    dashboardNav.classList.remove("active");
    driversNav.classList.remove("active");
    vehiclesNav.classList.add("active");
    customersNav.classList.remove("active");
    reportsNav.classList.remove("active");
}




function showCustomersPage() {
    dashboardElements.forEach(element => element.hidden = true);

    driversSection.hidden = true;
    vehiclesSection.hidden = true;
    customersSection.hidden = false;
    reportsSection.hidden = true;

    renderCustomers();

    dashboardNav.classList.remove("active");
    driversNav.classList.remove("active");
    vehiclesNav.classList.remove("active");
    customersNav.classList.add("active");
    reportsNav.classList.remove("active");
}


function showReportsPage(){
    dashboardElements.forEach(element => element.hidden=true);

    driversSection.hidden =true;
    vehiclesSection.hidden=true;
    customersSection.hidden=true;
    reportsSection.hidden=false;

    renderReports();

    dashboardNav.classList.remove ("active");
    driversNav.classList.remove("active");
    vehiclesNav.classList.remove("active");
    customersNav.classList.remove("active");
    reportsNav.classList.add("active");
}

driversNav.addEventListener("click", event => {
    event.preventDefault();
    showDriversPage();
});

dashboardNav.addEventListener("click", event => {
    event.preventDefault();
    showDashboardPage();
});

vehiclesNav.addEventListener("click", event => {
    event.preventDefault();
    showVehiclesPage();
});

customersNav.addEventListener("click", event =>{
    event.preventDefault();
    showCustomersPage();
});

reportsNav.addEventListener("click",  event=> {
    event.preventDefault();
    showReportsPage();
});
// ==========================================
// BACK TO DASHBOARD BUTTON
// ==========================================

document.getElementById("backToDashboard").addEventListener("click", () => {
    showDashboardPage();
    window.scrollTo({ top: 0, behavior: "smooth" });
});


// ==========================================
// INITIALISE CABFLOW
// ==========================================

renderDrivers();
renderVehicles();
renderCustomers();
updateDashboard();