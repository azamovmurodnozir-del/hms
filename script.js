// =============================================
// DATA STORAGE (LOCAL STORAGE)
// =============================================

// Initialize data
function initializeData() {
    if (!localStorage.getItem('users')) {
        const users = [
            { id: 1, username: 'admin', password: '123456', role: 'Admin', email: 'admin@hotel.com' },
            { id: 2, username: 'receptionist', password: '123456', role: 'Receptionist', email: 'receptionist@hotel.com' },
            { id: 3, username: 'housekeeper', password: '123456', role: 'Housekeeper', email: 'housekeeper@hotel.com' }
        ];
        localStorage.setItem('users', JSON.stringify(users));
    }

    if (!localStorage.getItem('rooms')) {
        const rooms = [
            { id: 1, roomNumber: '101', type: 'Standard', capacity: 2, price: 100, status: 'Available', createdAt: new Date().toISOString() },
            { id: 2, roomNumber: '102', type: 'Standard', capacity: 2, price: 100, status: 'Available', createdAt: new Date().toISOString() },
            { id: 3, roomNumber: '103', type: 'Deluxe', capacity: 2, price: 150, status: 'Available', createdAt: new Date().toISOString() },
            { id: 4, roomNumber: '104', type: 'Deluxe', capacity: 2, price: 150, status: 'Available', createdAt: new Date().toISOString() },
            { id: 5, roomNumber: '201', type: 'Suite', capacity: 4, price: 250, status: 'Available', createdAt: new Date().toISOString() },
            { id: 6, roomNumber: '202', type: 'Suite', capacity: 4, price: 250, status: 'Available', createdAt: new Date().toISOString() }
        ];
        localStorage.setItem('rooms', JSON.stringify(rooms));
    }

    if (!localStorage.getItem('guests')) {
        const guests = [
            { id: 1, firstName: 'John', lastName: 'Smith', email: 'john@email.com', phone: '555-1234', passport: 'PS12345', address: '123 Main St', createdAt: new Date().toISOString() },
            { id: 2, firstName: 'Jane', lastName: 'Doe', email: 'jane@email.com', phone: '555-5678', passport: 'PS67890', address: '456 Oak Ave', createdAt: new Date().toISOString() }
        ];
        localStorage.setItem('guests', JSON.stringify(guests));
    }

    if (!localStorage.getItem('bookings')) {
        const bookings = [];
        localStorage.setItem('bookings', JSON.stringify(bookings));
    }
}

// =============================================
// AUTHENTICATION
// =============================================

function login(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('errorMessage');

    const users = JSON.parse(localStorage.getItem('users'));
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location.href = 'dashboard.html';
    } else {
        errorMsg.textContent = '❌ Invalid username or password';
        errorMsg.classList.add('show');
        setTimeout(() => {
            errorMsg.classList.remove('show');
        }, 3000);
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function resetForm() {
    document.getElementById('loginForm').reset();
    document.getElementById('errorMessage').classList.remove('show');
}

// =============================================
// DASHBOARD INITIALIZATION
// =============================================

window.addEventListener('load', function() {
    initializeData();
    
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    if (currentPage === 'dashboard.html' || currentPage === '') {
        initializeDashboard();
    }
});

function initializeDashboard() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    // Set user info
    document.getElementById('currentUser').textContent = currentUser.username;
    document.getElementById('userRole').textContent = currentUser.role;

    // Check permissions
    if (currentUser.role === 'Admin') {
        document.getElementById('addRoomBtn').style.display = 'block';
        document.getElementById('addGuestBtn').style.display = 'block';
        document.getElementById('addBookingBtn').style.display = 'block';
        document.getElementById('reportsNav').style.display = 'block';
    } else if (currentUser.role === 'Receptionist') {
        document.getElementById('addGuestBtn').style.display = 'block';
        document.getElementById('addBookingBtn').style.display = 'block';
    }

    // Load data
    loadDashboard();
    loadRooms();
    loadGuests();
    loadBookings();
}

// =============================================
// NAVIGATION
// =============================================

function showDashboard() {
    hideAllSections();
    document.getElementById('dashboardSection').classList.add('active');
    loadDashboard();
    setActiveNav(0);
}

function showRooms() {
    hideAllSections();
    document.getElementById('roomsSection').classList.add('active');
    loadRooms();
    setActiveNav(1);
}

function showGuests() {
    hideAllSections();
    document.getElementById('guestsSection').classList.add('active');
    loadGuests();
    setActiveNav(2);
}

function showBookings() {
    hideAllSections();
    document.getElementById('bookingsSection').classList.add('active');
    loadBookings();
    setActiveNav(3);
}

function showReports() {
    hideAllSections();
    document.getElementById('reportsSection').classList.add('active');
    loadReports();
    setActiveNav(4);
}

function hideAllSections() {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
}

function setActiveNav(index) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    if (navLinks[index]) {
        navLinks[index].classList.add('active');
    }
}

// =============================================
// DASHBOARD
// =============================================

function loadDashboard() {
    const rooms = JSON.parse(localStorage.getItem('rooms'));
    const bookings = JSON.parse(localStorage.getItem('bookings'));
    
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(r => r.status === 'Occupied').length;
    const availableRooms = rooms.filter(r => r.status === 'Available').length;
    const cleaningRooms = rooms.filter(r => r.status === 'Cleaning').length;
    
    document.getElementById('totalRooms').textContent = totalRooms;
    document.getElementById('occupiedRooms').textContent = occupiedRooms;
    document.getElementById('availableRooms').textContent = availableRooms;
    document.getElementById('cleaningRooms').textContent = cleaningRooms;
    
    // Today's bookings
    const today = new Date().toISOString().split('T')[0];
    const todayBookings = bookings.filter(b => b.checkIn === today);
    
    const tbody = document.getElementById('todayBookingsTable');
    if (todayBookings.length > 0) {
        tbody.innerHTML = todayBookings.map(booking => {
            const room = rooms.find(r => r.id === booking.roomId);
            const guest = JSON.parse(localStorage.getItem('guests')).find(g => g.id === booking.guestId);
            
            return `
                <tr>
                    <td>${room?.roomNumber || 'N/A'}</td>
                    <td>${guest?.firstName} ${guest?.lastName}</td>
                    <td>${booking.checkIn}</td>
                    <td>${booking.checkOut}</td>
                    <td><span class="badge badge-${booking.status.toLowerCase()}">${booking.status}</span></td>
                </tr>
            `;
        }).join('');
    } else {
        tbody.innerHTML = '<tr><td colspan="5">No bookings today</td></tr>';
    }
}

// =============================================
// ROOMS MANAGEMENT
// =============================================

function loadRooms() {
    const rooms = JSON.parse(localStorage.getItem('rooms'));
    displayRooms(rooms);
}

function displayRooms(roomsToDisplay) {
    const tbody = document.getElementById('roomsTable');
    
    if (roomsToDisplay.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7">No rooms found</td></tr>';
        return;
    }

    tbody.innerHTML = roomsToDisplay.map((room, index) => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        let actions = '';
        
        if (currentUser.role === 'Admin') {
            actions = `
                <div class="action-buttons">
                    <button class="btn-edit" onclick="editRoom(${room.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteRoom(${room.id})">Delete</button>
                </div>
            `;
        } else if (currentUser.role === 'Housekeeper') {
            actions = `
                <div class="action-buttons">
                    <button class="btn-view" onclick="updateRoomStatus(${room.id})">Update Status</button>
                </div>
            `;
        }

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${room.roomNumber}</td>
                <td>${room.type}</td>
                <td>${room.capacity}</td>
                <td>$${room.price}</td>
                <td><span class="badge badge-${room.status.toLowerCase()}">${room.status}</span></td>
                <td>${actions}</td>
            </tr>
        `;
    }).join('');
}

function filterRooms() {
    const rooms = JSON.parse(localStorage.getItem('rooms'));
    const search = document.getElementById('roomSearch').value.toLowerCase();
    const typeFilter = document.getElementById('roomTypeFilter').value;
    const statusFilter = document.getElementById('roomStatusFilter').value;

    const filtered = rooms.filter(room => {
        const matchesSearch = room.roomNumber.includes(search);
        const matchesType = !typeFilter || room.type === typeFilter;
        const matchesStatus = !statusFilter || room.status === statusFilter;
        
        return matchesSearch && matchesType && matchesStatus;
    });

    displayRooms(filtered);
}

function showAddRoomModal() {
    document.getElementById('roomId').value = '';
    document.getElementById('roomNumber').value = '';
    document.getElementById('roomType').value = '';
    document.getElementById('roomCapacity').value = '';
    document.getElementById('roomPrice').value = '';
    document.getElementById('roomStatus').value = 'Available';
    document.getElementById('roomModalTitle').textContent = 'Add New Room';
    document.getElementById('roomModal').classList.add('show');
}

function editRoom(roomId) {
    const rooms = JSON.parse(localStorage.getItem('rooms'));
    const room = rooms.find(r => r.id === roomId);

    if (room) {
        document.getElementById('roomId').value = room.id;
        document.getElementById('roomNumber').value = room.roomNumber;
        document.getElementById('roomType').value = room.type;
        document.getElementById('roomCapacity').value = room.capacity;
        document.getElementById('roomPrice').value = room.price;
        document.getElementById('roomStatus').value = room.status;
        document.getElementById('roomModalTitle').textContent = 'Edit Room';
        document.getElementById('roomModal').classList.add('show');
    }
}

function saveRoom(event) {
    event.preventDefault();

    const roomId = document.getElementById('roomId').value;
    const roomNumber = document.getElementById('roomNumber').value;
    const roomType = document.getElementById('roomType').value;
    const roomCapacity = document.getElementById('roomCapacity').value;
    const roomPrice = document.getElementById('roomPrice').value;
    const roomStatus = document.getElementById('roomStatus').value;

    // Validation
    if (!roomNumber || !roomType || !roomCapacity || !roomPrice) {
        document.getElementById('roomFormError').textContent = '❌ Please fill all fields';
        document.getElementById('roomFormError').style.display = 'block';
        return;
    }

    const rooms = JSON.parse(localStorage.getItem('rooms'));
    let newRooms;

    if (roomId) {
        // Update existing
        newRooms = rooms.map(r => 
            r.id == roomId ? {
                ...r,
                roomNumber,
                type: roomType,
                capacity: parseInt(roomCapacity),
                price: parseFloat(roomPrice),
                status: roomStatus
            } : r
        );
    } else {
        // Add new
        const newRoom = {
            id: Math.max(...rooms.map(r => r.id), 0) + 1,
            roomNumber,
            type: roomType,
            capacity: parseInt(roomCapacity),
            price: parseFloat(roomPrice),
            status: roomStatus,
            createdAt: new Date().toISOString()
        };
        newRooms = [...rooms, newRoom];
    }

    localStorage.setItem('rooms', JSON.stringify(newRooms));
    closeRoomModal();
    loadRooms();
    showSuccess('✅ Room saved successfully!');
}

function deleteRoom(roomId) {
    if (confirm('Are you sure you want to delete this room?')) {
        let rooms = JSON.parse(localStorage.getItem('rooms'));
        rooms = rooms.filter(r => r.id !== roomId);
        localStorage.setItem('rooms', JSON.stringify(rooms));
        loadRooms();
        showSuccess('✅ Room deleted successfully!');
    }
}

function updateRoomStatus(roomId) {
    const rooms = JSON.parse(localStorage.getItem('rooms'));
    const room = rooms.find(r => r.id === roomId);

    if (room) {
        const newStatus = prompt(`Current status: ${room.status}\n\nSelect new status:\n1. Available\n2. Occupied\n3. Cleaning\n4. Maintenance`);
        
        const statusMap = { '1': 'Available', '2': 'Occupied', '3': 'Cleaning', '4': 'Maintenance' };
        
        if (statusMap[newStatus]) {
            room.status = statusMap[newStatus];
            localStorage.setItem('rooms', JSON.stringify(rooms));
            loadRooms();
            loadDashboard();
            showSuccess('✅ Room status updated successfully!');
        }
    }
}

function closeRoomModal() {
    document.getElementById('roomModal').classList.remove('show');
    document.getElementById('roomForm').reset();
    document.getElementById('roomFormError').style.display = 'none';
}

// =============================================
// GUESTS MANAGEMENT
// =============================================

function loadGuests() {
    const guests = JSON.parse(localStorage.getItem('guests'));
    displayGuests(guests);
}

function displayGuests(guestsToDisplay) {
    const tbody = document.getElementById('guestsTable');
    
    if (guestsToDisplay.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No guests found</td></tr>';
        return;
    }

    tbody.innerHTML = guestsToDisplay.map((guest, index) => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        let actions = '';
        
        if (currentUser.role === 'Admin' || currentUser.role === 'Receptionist') {
            actions = `
                <div class="action-buttons">
                    <button class="btn-view" onclick="viewGuestProfile(${guest.id})">View</button>
                    <button class="btn-edit" onclick="editGuest(${guest.id})">Edit</button>
                    ${currentUser.role === 'Admin' ? `<button class="btn-delete" onclick="deleteGuest(${guest.id})">Delete</button>` : ''}
                </div>
            `;
        }

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${guest.firstName} ${guest.lastName}</td>
                <td>${guest.email}</td>
                <td>${guest.phone}</td>
                <td>${guest.passport}</td>
                <td>${actions}</td>
            </tr>
        `;
    }).join('');
}

function filterGuests() {
    const guests = JSON.parse(localStorage.getItem('guests'));
    const search = document.getElementById('guestSearch').value.toLowerCase();

    const filtered = guests.filter(guest => {
        const fullName = `${guest.firstName} ${guest.lastName}`.toLowerCase();
        return fullName.includes(search) || guest.email.toLowerCase().includes(search) || guest.phone.includes(search);
    });

    displayGuests(filtered);
}

function showAddGuestModal() {
    document.getElementById('guestId').value = '';
    document.getElementById('guestFirstName').value = '';
    document.getElementById('guestLastName').value = '';
    document.getElementById('guestEmail').value = '';
    document.getElementById('guestPhone').value = '';
    document.getElementById('guestPassport').value = '';
    document.getElementById('guestAddress').value = '';
    document.getElementById('guestModalTitle').textContent = 'Add New Guest';
    document.getElementById('guestModal').classList.add('show');
}

function editGuest(guestId) {
    const guests = JSON.parse(localStorage.getItem('guests'));
    const guest = guests.find(g => g.id === guestId);

    if (guest) {
        document.getElementById('guestId').value = guest.id;
        document.getElementById('guestFirstName').value = guest.firstName;
        document.getElementById('guestLastName').value = guest.lastName;
        document.getElementById('guestEmail').value = guest.email;
        document.getElementById('guestPhone').value = guest.phone;
        document.getElementById('guestPassport').value = guest.passport;
        document.getElementById('guestAddress').value = guest.address;
        document.getElementById('guestModalTitle').textContent = 'Edit Guest';
        document.getElementById('guestModal').classList.add('show');
    }
}

function viewGuestProfile(guestId) {
    const guests = JSON.parse(localStorage.getItem('guests'));
    const guest = guests.find(g => g.id === guestId);
    const bookings = JSON.parse(localStorage.getItem('bookings'));
    const rooms = JSON.parse(localStorage.getItem('rooms'));

    if (guest) {
        document.getElementById('profileName').textContent = `${guest.firstName} ${guest.lastName}`;
        document.getElementById('profileEmail').textContent = guest.email;
        document.getElementById('profilePhone').textContent = guest.phone;
        document.getElementById('profilePassport').textContent = guest.passport;
        document.getElementById('profileAddress').textContent = guest.address;

        const guestBookings = bookings.filter(b => b.guestId === guest.id);
        const bookingTableBody = document.getElementById('guestBookingHistory');

        if (guestBookings.length > 0) {
            bookingTableBody.innerHTML = guestBookings.map(booking => {
                const room = rooms.find(r => r.id === booking.roomId);
                return `
                    <tr>
                        <td>${room?.roomNumber || 'N/A'}</td>
                        <td>${booking.checkIn}</td>
                        <td>${booking.checkOut}</td>
                        <td>$${booking.totalPrice}</td>
                        <td><span class="badge badge-${booking.status.toLowerCase()}">${booking.status}</span></td>
                    </tr>
                `;
            }).join('');
        } else {
            bookingTableBody.innerHTML = '<tr><td colspan="5">No bookings</td></tr>';
        }

        document.getElementById('guestProfileModal').classList.add('show');
    }
}

function saveGuest(event) {
    event.preventDefault();

    const guestId = document.getElementById('guestId').value;
    const firstName = document.getElementById('guestFirstName').value;
    const lastName = document.getElementById('guestLastName').value;
    const email = document.getElementById('guestEmail').value;
    const phone = document.getElementById('guestPhone').value;
    const passport = document.getElementById('guestPassport').value;
    const address = document.getElementById('guestAddress').value;

    // Validation
    if (!firstName || !lastName || !email || !phone || !passport) {
        document.getElementById('guestFormError').textContent = '❌ Please fill all required fields';
        document.getElementById('guestFormError').style.display = 'block';
        return;
    }

    if (!validateEmail(email)) {
        document.getElementById('guestFormError').textContent = '❌ Invalid email format';
        document.getElementById('guestFormError').style.display = 'block';
        return;
    }

    if (!validatePhone(phone)) {
        document.getElementById('guestFormError').textContent = '❌ Phone must be 7-15 digits';
        document.getElementById('guestFormError').style.display = 'block';
        return;
    }

    const guests = JSON.parse(localStorage.getItem('guests'));
    let newGuests;

    if (guestId) {
        newGuests = guests.map(g => 
            g.id == guestId ? {
                ...g,
                firstName,
                lastName,
                email,
                phone,
                passport,
                address
            } : g
        );
    } else {
        const newGuest = {
            id: Math.max(...guests.map(g => g.id), 0) + 1,
            firstName,
            lastName,
            email,
            phone,
            passport,
            address,
            createdAt: new Date().toISOString()
        };
        newGuests = [...guests, newGuest];
    }

    localStorage.setItem('guests', JSON.stringify(newGuests));
    closeGuestModal();
    loadGuests();
    populateGuestSelect();
    showSuccess('✅ Guest saved successfully!');
}

function deleteGuest(guestId) {
    if (confirm('Are you sure? This will also delete all associated bookings.')) {
        let guests = JSON.parse(localStorage.getItem('guests'));
        let bookings = JSON.parse(localStorage.getItem('bookings'));
        
        guests = guests.filter(g => g.id !== guestId);
        bookings = bookings.filter(b => b.guestId !== guestId);
        
        localStorage.setItem('guests', JSON.stringify(guests));
        localStorage.setItem('bookings', JSON.stringify(bookings));
        loadGuests();
        loadBookings();
        showSuccess('✅ Guest deleted successfully!');
    }
}

function closeGuestModal() {
    document.getElementById('guestModal').classList.remove('show');
    document.getElementById('guestForm').reset();
    document.getElementById('guestFormError').style.display = 'none';
}

function closeGuestProfileModal() {
    document.getElementById('guestProfileModal').classList.remove('show');
}

// =============================================
// BOOKINGS MANAGEMENT
// =============================================

function loadBookings() {
    const bookings = JSON.parse(localStorage.getItem('bookings'));
    displayBookings(bookings);
}

function displayBookings(bookingsToDisplay) {
    const tbody = document.getElementById('bookingsTable');
    const rooms = JSON.parse(localStorage.getItem('rooms'));
    const guests = JSON.parse(localStorage.getItem('guests'));
    
    if (bookingsToDisplay.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9">No bookings found</td></tr>';
        return;
    }

    tbody.innerHTML = bookingsToDisplay.map((booking, index) => {
        const room = rooms.find(r => r.id === booking.roomId);
        const guest = guests.find(g => g.id === booking.guestId);
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        let actions = '';
        if (currentUser.role === 'Admin' || currentUser.role === 'Receptionist') {
            actions = `
                <div class="action-buttons">
                    <button class="btn-edit" onclick="editBooking(${booking.id})">Edit</button>
                    ${currentUser.role === 'Admin' ? `<button class="btn-delete" onclick="deleteBooking(${booking.id})">Delete</button>` : ''}
                </div>
            `;
        }

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${room?.roomNumber || 'N/A'}</td>
                <td>${guest?.firstName} ${guest?.lastName}</td>
                <td>${booking.checkIn}</td>
                <td>${booking.checkOut}</td>
                <td>$${booking.totalPrice}</td>
                <td><span class="badge badge-${booking.paymentStatus.toLowerCase()}">${booking.paymentStatus}</span></td>
                <td><span class="badge badge-${booking.status.toLowerCase()}">${booking.status}</span></td>
                <td>${actions}</td>
            </tr>
        `;
    }).join('');
}

function filterBookings() {
    const bookings = JSON.parse(localStorage.getItem('bookings'));
    const search = document.getElementById('bookingSearch').value.toLowerCase();
    const statusFilter = document.getElementById('bookingStatusFilter').value;

    const filtered = bookings.filter(booking => {
        const matchesStatus = !statusFilter || booking.status === statusFilter;
        return matchesStatus;
    });

    displayBookings(filtered);
}

function showAddBookingModal() {
    document.getElementById('bookingId').value = '';
    document.getElementById('bookingGuest').value = '';
    document.getElementById('bookingRoom').value = '';
    document.getElementById('bookingCheckIn').value = '';
    document.getElementById('bookingCheckOut').value = '';
    document.getElementById('bookingStatus').value = 'Pending';
    document.getElementById('bookingTotal').value = '';
    document.getElementById('bookingPaymentStatus').value = 'Unpaid';
    document.getElementById('bookingModalTitle').textContent = 'Create New Booking';
    
    populateGuestSelect();
    populateRoomSelect();
    
    document.getElementById('bookingModal').classList.add('show');
}

function editBooking(bookingId) {
    const bookings = JSON.parse(localStorage.getItem('bookings'));
    const booking = bookings.find(b => b.id === bookingId);

    if (booking) {
        document.getElementById('bookingId').value = booking.id;
        document.getElementById('bookingGuest').value = booking.guestId;
        document.getElementById('bookingRoom').value = booking.roomId;
        document.getElementById('bookingCheckIn').value = booking.checkIn;
        document.getElementById('bookingCheckOut').value = booking.checkOut;
        document.getElementById('bookingStatus').value = booking.status;
        document.getElementById('bookingTotal').value = booking.totalPrice;
        document.getElementById('bookingPaymentStatus').value = booking.paymentStatus;
        document.getElementById('bookingModalTitle').textContent = 'Edit Booking';
        
        populateGuestSelect();
        populateRoomSelect();
        
        document.getElementById('bookingModal').classList.add('show');
    }
}

function populateGuestSelect() {
    const guests = JSON.parse(localStorage.getItem('guests'));
    const select = document.getElementById('bookingGuest');
    
    select.innerHTML = '<option value="">Select Guest</option>' + guests.map(guest => 
        `<option value="${guest.id}">${guest.firstName} ${guest.lastName}</option>`
    ).join('');
}

function populateRoomSelect() {
    const rooms = JSON.parse(localStorage.getItem('rooms'));
    const select = document.getElementById('bookingRoom');
    
    select.innerHTML = '<option value="">Select Room</option>' + rooms.map(room => 
        `<option value="${room.id}" data-price="${room.price}">Room ${room.roomNumber} - $${room.price}/night (${room.status})</option>`
    ).join('');
}

function updateBookingPrice() {
    const roomId = document.getElementById('bookingRoom').value;
    const checkIn = document.getElementById('bookingCheckIn').value;
    const checkOut = document.getElementById('bookingCheckOut').value;

    if (roomId && checkIn && checkOut) {
        const rooms = JSON.parse(localStorage.getItem('rooms'));
        const room = rooms.find(r => r.id == roomId);

        if (room) {
            const startDate = new Date(checkIn);
            const endDate = new Date(checkOut);
            const nights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));

            if (nights > 0) {
                const totalPrice = room.price * nights;
                document.getElementById('bookingTotal').value = totalPrice.toFixed(2);
            }
        }
    }
}

function saveBooking(event) {
    event.preventDefault();

    const bookingId = document.getElementById('bookingId').value;
    const guestId = document.getElementById('bookingGuest').value;
    const roomId = document.getElementById('bookingRoom').value;
    const checkIn = document.getElementById('bookingCheckIn').value;
    const checkOut = document.getElementById('bookingCheckOut').value;
    const status = document.getElementById('bookingStatus').value;
    const totalPrice = document.getElementById('bookingTotal').value;
    const paymentStatus = document.getElementById('bookingPaymentStatus').value;

    // Validation
    if (!guestId || !roomId || !checkIn || !checkOut || !totalPrice) {
        document.getElementById('bookingFormError').textContent = '❌ Please fill all fields';
        document.getElementById('bookingFormError').style.display = 'block';
        return;
    }

    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);
    if (endDate <= startDate) {
        document.getElementById('bookingFormError').textContent = '❌ Check-out date must be after check-in date';
        document.getElementById('bookingFormError').style.display = 'block';
        return;
    }

    const bookings = JSON.parse(localStorage.getItem('bookings'));
    let newBookings;

    if (bookingId) {
        newBookings = bookings.map(b => 
            b.id == bookingId ? {
                ...b,
                guestId: parseInt(guestId),
                roomId: parseInt(roomId),
                checkIn,
                checkOut,
                status,
                totalPrice: parseFloat(totalPrice),
                paymentStatus
            } : b
        );
    } else {
        const newBooking = {
            id: Math.max(...bookings.map(b => b.id), 0) + 1,
            guestId: parseInt(guestId),
            roomId: parseInt(roomId),
            checkIn,
            checkOut,
            status,
            totalPrice: parseFloat(totalPrice),
            paymentStatus,
            createdAt: new Date().toISOString()
        };
        newBookings = [...bookings, newBooking];
    }

    localStorage.setItem('bookings', JSON.stringify(newBookings));
    closeBookingModal();
    loadBookings();
    loadDashboard();
    showSuccess('✅ Booking saved successfully!');
}

function deleteBooking(bookingId) {
    if (confirm('Are you sure you want to delete this booking?')) {
        let bookings = JSON.parse(localStorage.getItem('bookings'));
        bookings = bookings.filter(b => b.id !== bookingId);
        localStorage.setItem('bookings', JSON.stringify(bookings));
        loadBookings();
        loadDashboard();
        showSuccess('✅ Booking deleted successfully!');
    }
}

function closeBookingModal() {
    document.getElementById('bookingModal').classList.remove('show');
    document.getElementById('bookingForm').reset();
    document.getElementById('bookingFormError').style.display = 'none';
}

// =============================================
// REPORTS
// =============================================

function loadReports() {
    const bookings = JSON.parse(localStorage.getItem('bookings'));
    const rooms = JSON.parse(localStorage.getItem('rooms'));
    
    // Total Revenue
    const totalRevenue = bookings
        .filter(b => b.status === 'Completed' || b.paymentStatus === 'Paid')
        .reduce((sum, b) => sum + b.totalPrice, 0);
    document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
    
    // Occupancy Rate
    const occupiedRooms = rooms.filter(r => r.status === 'Occupied').length;
    const occupancyRate = (occupiedRooms / rooms.length * 100).toFixed(1);
    document.getElementById('occupancyRate').textContent = `${occupancyRate}%`;
    
    // Total Guests
    const guests = JSON.parse(localStorage.getItem('guests'));
    document.getElementById('totalGuests').textContent = guests.length;
}

function generateRevenueReport() {
    alert('Revenue Report\n\nThis feature shows detailed revenue analysis.');
}

function generateOccupancyReport() {
    alert('Occupancy Report\n\nCurrent occupancy: See Dashboard statistics');
}

function generateGuestReport() {
    alert('Guest Report\n\nTotal guests registered in the system.');
}

// =============================================
// VALIDATION FUNCTIONS
// =============================================

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePhone(phone) {
    const phoneRegex = /^[0-9]{7,15}$/;
    return phoneRegex.test(phone.replace(/[-\s]/g, ''));
}

function showSuccess(message) {
    const div = document.createElement('div');
    div.className = 'success-message show';
    div.textContent = message;
    document.body.appendChild(div);
    
    setTimeout(() => {
        div.remove();
    }, 3000);
}