// Search or Add Customer
async function handleCustomer() {
    const phone = document.getElementById('phone').value;
    const first_name = document.getElementById('firstName').value;
    const last_name = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const passport_number = document.getElementById('passport').value;

    if (!phone) {
        alert("Please enter a customer phone number.");
        return;
    }

    const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, first_name, last_name, email, passport_number })
    });

    const data = await res.json();
    let custId = data.customer ? data.customer.customer_id : data.customer_id;
    document.getElementById('customerInfo').innerHTML = `<strong>Customer Active (ID: ${custId})</strong>`;

    loadCustomerHistory(custId);
}

// Fetch Customer Transaction History
async function loadCustomerHistory(customerId) {
    const res = await fetch(`/api/customers/${customerId}/history`);
    const history = await res.json();
    
    let historyText = "<h4>Previous Seven Star Travels Transactions:</h4>";
    if (history.length === 0) {
        historyText += "<p>New Customer — No prior bookings found.</p>";
    } else {
        historyText += "<ul>";
        history.forEach(item => {
            historyText += `<li>${item.service_type} — ₹${item.amount_paid} on ${item.booking_date.split('T')[0]}</li>`;
        });
        historyText += "</ul>";
    }
    document.getElementById('customerInfo').innerHTML += historyText;
}

// Delete Customer Function
async function deleteCustomer() {
    const customerId = document.getElementById('deleteCustomerId').value;
    
    if (!customerId) {
        alert("Please enter a Customer ID to delete.");
        return;
    }

    if (!confirm(`Are you sure you want to permanently delete Customer ID ${customerId}? This will also delete all linked bookings and pending tasks.`)) {
        return;
    }

    const res = await fetch(`/api/customers/${customerId}`, { method: 'DELETE' });
    const data = await res.json();
    alert(data.message);
    
    // Clear display inputs and refresh tables
    document.getElementById('deleteCustomerId').value = '';
    document.getElementById('customerInfo').innerHTML = '';
    loadPendingTasks();
}

// Save Service Booking
async function addBooking() {
    const customer_id = document.getElementById('bookingCustomerId').value;
    const service_id = document.getElementById('serviceType').value;
    const amount_paid = document.getElementById('amountPaid').value;
    const booking_date = document.getElementById('bookingDate').value;

    if (!customer_id || !amount_paid || !booking_date) {
        alert("Fill in all booking details.");
        return;
    }

    const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id, service_id, amount_paid, booking_date })
    });
    const result = await res.json();
    alert(result.message);
}

// Register Pending Task
async function addPendingTask() {
    const customer_id = document.getElementById('taskCustomerId').value;
    const query_title = document.getElementById('taskTitle').value;

    if (!customer_id || !query_title) {
        alert("Please specify Customer ID and Task Details.");
        return;
    }

    const res = await fetch('/api/queries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id, query_title })
    });
    const result = await res.json();
    alert(result.message);
    loadPendingTasks();
}

// Fetch All Active Pending Tasks
async function loadPendingTasks() {
    const res = await fetch('/api/queries/pending');
    const tasks = await res.json();
    
    const tbody = document.getElementById('pendingTasksTable');
    tbody.innerHTML = '';
    
    tasks.forEach(task => {
        tbody.innerHTML += `
            <tr>
                <td>${task.query_id}</td>
                <td>${task.customer_name}</td>
                <td>${task.phone}</td>
                <td>${task.query_title}</td>
                <td><button class="settle-btn" onclick="settleTask(${task.query_id})">Mark Settled</button></td>
            </tr>
        `;
    });
}

// Mark Pending Task as Settled
async function settleTask(queryId) {
    const res = await fetch(`/api/queries/${queryId}/settle`, { method: 'PUT' });
    const result = await res.json();
    alert(result.message);
    loadPendingTasks();
}

// Fetch Monthly Sales Overview
async function loadMonthlySales() {
    const res = await fetch('/api/analytics/monthly');
    const data = await res.json();
    
    const tbody = document.getElementById('monthlySalesTable');
    tbody.innerHTML = '';
    
    data.forEach(row => {
        tbody.innerHTML += `
            <tr>
                <td>${row.service_type}</td>
                <td>${row.total_sold}</td>
                <td>₹${row.total_revenue}</td>
            </tr>
        `;
    });
}
