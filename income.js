/* SIDE PANEL ACTIVE STATE */
/* AUTO ACTIVE SIDEBAR BASED ON PAGE */
const buttons = document.querySelectorAll('.common-panel');
const currentPage = window.location.pathname.split('/').pop();

buttons.forEach(btn => {
    const link = btn.getAttribute('data-link');

    if (link === currentPage) {
        btn.classList.add('active');
    }

    btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        if (link && link !== currentPage) {
            window.location.href = link;
        }
    });
});


/* INITIAL TOTALS */
let totalEarnings = 3283;
let totalHours = 112;
let incomeData = [];

/* ELEMENTS */
const modal = document.querySelector(".income-modal");
const addBtn = document.querySelector(".add-income-btn");
const closeBtn = document.querySelector(".close-modal");
const saveBtn = document.querySelector(".save-income");

const earningsEl = document.querySelectorAll(".summary-item .value")[0];
const hoursEl = document.querySelectorAll(".summary-item .value")[1];

const barChart = document.querySelector(".bar-chart");
const historyList = document.querySelector(".history-list");

let selectedMonth = "DECEMBER";

/* MONTH SELECTION */
document.querySelectorAll(".month-container").forEach(month => {
    month.addEventListener("click", () => {
        document.querySelectorAll(".month-container")
            .forEach(m => m.classList.remove("december"));
        month.classList.add("december");
        selectedMonth = month.textContent;
    });
});

/* MODAL CONTROLS */
addBtn.onclick = () => modal.classList.remove("hidden");
closeBtn.onclick = () => modal.classList.add("hidden");

/* SAVE INCOME */
saveBtn.onclick = () => {
    const amount = Number(document.getElementById("incomeAmount").value);
    const hours = Number(document.getElementById("incomeHours").value);
    const source = document.getElementById("incomeSource").value;

    if (!amount || !hours || !source) return;

    const entry = {
        id: Date.now(),
        month: selectedMonth,
        amount,
        hours,
        source
    };

    incomeData.push(entry);
    saveToStorage();
    updateTotals(amount, hours);
    addBar(entry);
    addHistory(entry);

    modal.classList.add("hidden");
    document.getElementById("incomeAmount").value = "";
    document.getElementById("incomeHours").value = "";
    document.getElementById("incomeSource").value = "";
};

/* TOTAL UPDATE */
function updateTotals(amount, hours) {
    totalEarnings += amount;
    totalHours += hours;

    earningsEl.textContent = `$${totalEarnings.toLocaleString()}.00`;
    hoursEl.textContent = totalHours;

    localStorage.setItem(INCOME_TOTAL_KEY, totalEarnings);
}


/* BAR CHART */
function addBar(entry) {
    const group = document.createElement("div");
    group.className = "bar-group";
    group.dataset.id = entry.id;

    const earnBar = document.createElement("div");
    earnBar.className = "bar earnings";
    earnBar.style.height = Math.min(entry.amount / 20, 180) + "px";

    const hourBar = document.createElement("div");
    hourBar.className = "bar hours";
    hourBar.style.height = Math.min(entry.hours * 3, 150) + "px";

    group.append(earnBar, hourBar);
    barChart.appendChild(group);
}

/* HISTORY */
function addHistory(entry) {
    const item = document.createElement("div");
    item.className = "history-item";
    item.dataset.id = entry.id;

    item.innerHTML = `
        <span>${entry.month}</span>
        <span>$${entry.amount}</span>
        <span>${entry.hours} hrs</span>
        <span>${entry.source}</span>
        <button class="delete-btn">✖</button>
    `;

    item.querySelector(".delete-btn").onclick = () => deleteEntry(entry.id);
    historyList.appendChild(item);
}

/* DELETE ENTRY */
function deleteEntry(id) {
    const index = incomeData.findIndex(i => i.id === id);
    if (index === -1) return;

    const entry = incomeData[index];

    totalEarnings -= entry.amount;
    totalHours -= entry.hours;

    earningsEl.textContent = `$${totalEarnings.toLocaleString()}.00`;
    hoursEl.textContent = totalHours;

    localStorage.setItem(INCOME_TOTAL_KEY, totalEarnings);

    incomeData.splice(index, 1);
    saveToStorage();

    document.querySelector(`.history-item[data-id="${id}"]`)?.remove();
    document.querySelector(`.bar-group[data-id="${id}"]`)?.remove();
}

/* LOCAL STORAGE KEYS */
const STORAGE_KEY = "income_dashboard_data";

/* SAVE TO STORAGE */
function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(incomeData));
}
/* ======================
   MONTH IN-PROGRESS ALERT
====================== */
document.querySelectorAll(".month-container, .months").forEach(el => {
  el.addEventListener("click", (e) => {
    e.stopPropagation(); // prevent double firing
    alert("🚧 The Month panel is in progress. Please check back soon!");
  });
});

/* LOAD FROM STORAGE */
function loadFromStorage() {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!data) return;

    incomeData = data;

    barChart.innerHTML = "";
    historyList.innerHTML = "";
    totalEarnings = 0;
    totalHours = 0;

    incomeData.forEach(entry => {
        totalEarnings += entry.amount;
        totalHours += entry.hours;
        addBar(entry);
        addHistory(entry);
    });

    earningsEl.textContent = `$${totalEarnings.toLocaleString()}.00`;
    hoursEl.textContent = totalHours;

    localStorage.setItem(INCOME_TOTAL_KEY, totalEarnings);
}

const INCOME_TOTAL_KEY = "income-total-v1";

window.addEventListener("DOMContentLoaded", loadFromStorage);
