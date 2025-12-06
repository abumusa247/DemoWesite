// Global table dimensions
const NUM_ROWS = 26; // R1 Header + R2 Date Row + R3-R26 (24 Time Slots)
const NUM_COLS = 8;  // C1 Time/Date Controls + C2-C8 (7 Days)

// Get the container element by its ID
const container = document.getElementById('table-container');

// --- Global state for date management ---
let currentWeekStart = new Date(); 

// Set the starting date to the Monday of the current week
function initializeWeekStart() {
    const today = new Date();
    const currentDayOfWeek = today.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
    // Calculate Monday (1) of this week. If today is Sunday (0), we need to subtract 6 days.
    const diffToMonday = today.getDate() - currentDayOfWeek + (currentDayOfWeek === 0 ? -6 : 1); 
    currentWeekStart.setDate(diffToMonday);
    currentWeekStart.setHours(0, 0, 0, 0);
}

// Helper to format time (0 -> 00:00, 24 -> 24:00)
function formatTime(hour) {
    if (hour === 24) return '24:00'; 
    return (hour < 10 ? '0' : '') + hour + ':00';
}

/**
 * Helper to get the date for a specific column in the current week (1=Mon, 7=Sun)
 * @param {number} colIndex - 1 (Monday) to 7 (Sunday)
 * @returns {Date} The date object for that day
 */
function getDateForColumn(colIndex) {
    const date = new Date(currentWeekStart);
    // Add (colIndex - 1) days since the loop starts at Monday (colIndex 1)
    date.setDate(currentWeekStart.getDate() + (colIndex - 1)); 
    return date;
}

/**
 * Changes the displayed week and re-renders the date row.
 * @param {number} direction - -1 for previous week, 1 for next week.
 */
function changeWeek(direction) {
    currentWeekStart.setDate(currentWeekStart.getDate() + (direction * 7));
    renderDateRow();
}


// --- Main Table Generation ---

function createDynamicTable() {
    // 1. Clear container and setup table
    container.innerHTML = '';
    const table = document.createElement('table');
    table.id = 'dynamicTable';
    container.classList.add('scrollable-container'); 

    // 2. Loop to create rows (<tr>)
    for (let i = 0; i < NUM_ROWS; i++) {
        const row = document.createElement('tr');
        row.id = `row-${i + 1}`; 

        // R1: Header Row (i = 0)
        if (i === 0) {
            const daysOfWeek = ["Date/Time", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
            
            const thead = document.createElement('thead');
            for (let j = 0; j < NUM_COLS; j++) {
                const header = document.createElement('th');
                header.textContent = daysOfWeek[j]; 
                row.appendChild(header);
            }
            thead.appendChild(row);
            table.appendChild(thead);

        } 
        // R2: Date/Navigation Row (i = 1)
        else if (i === 1) { 
            // Create empty cells with IDs for dynamic content
            for (let j = 0; j < NUM_COLS; j++) {
                const cell = document.createElement('td');
                cell.id = `date-cell-${j + 1}`; 
                row.appendChild(cell);
            }
            table.appendChild(row);
        }
        // R3 to R26: Time Slot Rows (i >= 2)
        else {
            for (let j = 0; j < NUM_COLS; j++) {
                const cell = document.createElement('td');
                cell.id = `cell-${i + 1}-${j + 1}`; 
                
                // C1: Time Column (j = 0)
                if (j === 0) {
                    const hour = i - 2; 
                    cell.textContent = formatTime(hour);
                    cell.classList.add('time-slot'); 
                } else {
                    // C2 to C8: Data cells (placeholder for availability)
                    cell.textContent = `Available`; 
                }

                row.appendChild(cell);
            }
            table.appendChild(row);
        }
    }

    container.appendChild(table);
}

// --- Date Row Rendering and Event Handling ---

function renderDateRow() {
    // C1: Date Label and Buttons (R2C1)
    const c1 = document.getElementById('date-cell-1');
    if (c1) {
        c1.innerHTML = `
            <button id="prevWeek" class="nav-button">&lt;</button>
            <span class="date-label">Date</span>
            <button id="nextWeek" class="nav-button">&gt;</button>
        `;
        c1.style.textAlign = 'center'; 
    }

    // C2 to C8: Individual Dates
    for (let j = 2; j <= 8; j++) {
        const cell = document.getElementById(`date-cell-${j}`);
        if (cell) {
            const date = getDateForColumn(j - 1); 
            const dayOfMonth = date.getDate();
            const monthName = date.toLocaleDateString('en-US', { month: 'short' });
            
            cell.textContent = `${monthName} ${dayOfMonth}`;
            cell.classList.add('date-header-cell');

            // Highlight today's date
            const today = new Date();
            if (date.toDateString() === today.toDateString()) {
                cell.classList.add('today-date');
            } else {
                cell.classList.remove('today-date');
            }
        }
    }
    
    // Attach event listeners
    document.getElementById('prevWeek')?.addEventListener('click', () => changeWeek(-1));
    document.getElementById('nextWeek')?.addEventListener('click', () => changeWeek(1));
}

// Initial setup and rendering
initializeWeekStart();
createDynamicTable();
renderDateRow();