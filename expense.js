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
const INVESTMENT_KEY = "investment-category-data";

function syncExpenseInvestmentToDashboard() {
    const investmentData = {
        Stocks: Number(document.getElementById("inv-stocks")?.value) || 0,
        "Mutual Funds": Number(document.getElementById("inv-mutual-funds")?.value) || 0,
        ETFs: Number(document.getElementById("inv-etfs")?.value) || 0,
        "Fixed Deposit": Number(document.getElementById("inv-fixed-deposit")?.value) || 0,
        Gold: Number(document.getElementById("inv-gold")?.value) || 0,
        Crypto: Number(document.getElementById("inv-crypto")?.value) || 0,
        "Real Estate": Number(document.getElementById("inv-real-estate")?.value) || 0
    };

    localStorage.setItem(INVESTMENT_KEY, JSON.stringify(investmentData));
}

/* 🔥 Listen to investment inputs inside EXPENSE page */
document
    .querySelectorAll('.common-main[data-category="investment"] input')
    .forEach(input => {
        input.addEventListener("input", syncExpenseInvestmentToDashboard);
    });

/* =========================
   GLOBAL STATE
========================= */
let expenseData = {};
let recentChanges = [];
const STORAGE_KEY = "expense-tracker-data-v1";
const LIMIT_AMOUNT = 15000;
let isRestoring = false;


/* =========================
   ELEMENTS
========================= */
const expenseCards = document.querySelectorAll(".expense-card");
const overlay = document.querySelector(".expense-overlay");
const closeBtn = document.querySelector(".close-btn");
const detailSections = document.querySelectorAll(
    ".detailing-under-expense .common-main"
);

/* =========================
   MODAL OPEN / CLOSE
========================= */
expenseCards.forEach(card => {
    card.addEventListener("click", () => {
        const category = card.dataset.category;

        detailSections.forEach(section =>
            section.classList.remove("active")
        );

        const target = document.querySelector(
            `.detailing-under-expense .common-main[data-category="${category}"]`
        );

        if (target) {
            target.classList.add("active");
            overlay.classList.add("active");
            document.body.style.overflow = "hidden";
        }
    });
});

closeBtn.addEventListener("click", closeModal);
overlay.addEventListener("click", e => {
    if (e.target === overlay) closeModal();
});

function closeModal() {
    overlay.classList.remove("active");
    document.body.style.overflow = "";
}

/* =========================
   HELPERS
========================= */
function formatCurrency(amount) {
    return `$${amount.toLocaleString("en-IN")}`;
}

/* =========================
   BAR CHART (Chart.js)
========================= */
const barCtx = document.getElementById("expenseBar");

const barChart = new Chart(barCtx, {
    type: "bar",
    data: {
        labels: [],
        datasets: [{
            label: "Expenses ₹",
            data: [],
            backgroundColor: "#6e72c5",
            borderRadius: 8
        }]
    },
    options: {
        responsive: true,
        scales: {
            x: { ticks: { color: "white" } },
            y: { ticks: { color: "white" } }
        },
        plugins: {
            legend: { labels: { color: "white" } }
        }
    }
});


/* =========================
   UPDATE CATEGORY TOTALS
========================= */
function updateCategoryTotals() {
    const categoryBox = this.closest(".common-main");
    if (!categoryBox) return;

    const category = categoryBox.dataset.category;
    let total = 0;

    categoryBox.querySelectorAll("input").forEach(inp => {
        total += Number(inp.value) || 0;
    });

    const totalSpan = categoryBox.querySelector(".total-value");
    if (totalSpan) totalSpan.textContent = total;

    const cardAmount = document.querySelector(
        `.expense-card[data-category="${category}"] h4`
    );
    if (cardAmount) cardAmount.textContent = formatCurrency(total);

    updateDashboard(category, total);
}

/* =========================
   MAIN DASHBOARD UPDATE
========================= */
function updateDashboard(category, total) {
    expenseData[category] = total;

    updateBarChart();
    updateDonut();
    updateRecent(category, total);
    updateRightTop3();
    renderTop3Donut();

    saveToStorage(); // ✅ ADD THIS
}


/* =========================
   BAR CHART UPDATE
========================= */
function updateBarChart() {
    barChart.data.labels = Object.keys(expenseData);
    barChart.data.datasets[0].data = Object.values(expenseData);
    barChart.update();
}

/* =========================
   DONUT TOTALS
========================= */
function updateDonut() {
    const values = Object.values(expenseData);
    const totalSpent = values.reduce((a, b) => a + b, 0);
    const rest = Math.max(LIMIT_AMOUNT - totalSpent, 0);

    const spentEl = document.getElementById("totalSpent");
    const restEl = document.getElementById("restAmount");

    if (spentEl) spentEl.textContent = formatCurrency(totalSpent);
    if (restEl) restEl.textContent = formatCurrency(rest);
    document.getElementById("totalSpent").textContent =
        formatCurrency(totalSpent);

    localStorage.setItem("TOTAL_SPENT", totalSpent);
}

/* =========================
   RECENT TRANSACTIONS (TOP 3)
========================= */
function updateRecent(category, total) {
    recentChanges.unshift({
        category,
        amount: total,
        time: new Date().toLocaleTimeString()
    });

    if (recentChanges.length > 3) recentChanges.pop();
    renderRecent();
}

function renderRecent() {
    const list = document.getElementById("recentList");
    if (!list) return;

    list.innerHTML = "";

    recentChanges.forEach(item => {
        const li = document.createElement("li");
        li.className = "recent-item";

        li.innerHTML = `
            <div class="recent-left">
                <div class="recent-icon">💸</div>
                <div>
                    <div class="recent-category">${item.category.toUpperCase()}</div>
                    <div class="recent-time">${item.time}</div>
                </div>
            </div>
            <div class="recent-amount">${formatCurrency(item.amount)}</div>
        `;

        list.appendChild(li);
    });
}

/* =========================
   RIGHT SIDE TOP 3 CARDS
========================= */
function updateRightTop3() {
    const sorted = Object.entries(expenseData)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);

    const cards = document.querySelectorAll(".top-content .card");

    cards.forEach((card, index) => {
        if (sorted[index]) {
            const [category, amount] = sorted[index];
            card.style.display = "block";
            card.querySelector("p").textContent = category.toUpperCase();
            card.querySelector("span").textContent = formatCurrency(amount);
        } else {
            card.style.display = "none";
        }
    });
}

/* =========================
   TOP 3 UNDER DONUT
========================= */
function getTop3Expenses() {
    return Object.entries(expenseData)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);
}
function renderTop3Donut() {
    const container = document.getElementById("top3List");
    if (!container) return;

    container.innerHTML = "";

    const colors = ["#ff9f1a", "#6e72c5", "#00f2ff"];
    const top3 = getTop3Expenses();

    // Update Top-3 List
    top3.forEach(([category, amount], index) => {
        const div = document.createElement("div");
        div.className = "top3-item";

        div.innerHTML = `
            <div class="top3-left">
                <span class="top3-dot" style="background:${colors[index]}"></span>
                <span class="top3-name">${category.toUpperCase()}</span>
            </div>
            <span class="top3-amount">${formatCurrency(amount)}</span>
        `;

        container.appendChild(div);
    });

    // 🔥 UPDATE TOP-3 BAR GRAPH
    top3BarChart.data.labels = top3.map(item => item[0].toUpperCase());
    top3BarChart.data.datasets[0].data = top3.map(item => item[1]);
    top3BarChart.update();
}

const top3BarCtx = document.getElementById("top3Bar");

const top3BarChart = new Chart(top3BarCtx, {
    type: "bar",
    data: {
        labels: [],
        datasets: [{
            label: "₹ Spent",
            data: [],
            backgroundColor: ["#ff9f1a", "#6e72c5", "#00f2ff"],
            borderRadius: 10
        }]
    },
    options: {
        responsive: true,
        indexAxis: "y",
        scales: {
            x: {
                ticks: { color: "white" },
                grid: { display: false }
            },
            y: {
                ticks: { color: "white" },
                grid: { display: false }
            }
        },
        plugins: {
            legend: { display: false }
        }
    }
});
function saveToStorage() {
    if (isRestoring) return;

    const inputs = {};
    document
        .querySelectorAll(".detailing-under-expense input[data-name]")
        .forEach(input => {
            inputs[input.dataset.name] = input.value;
        });

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ expenseData, inputs })
    );
}
function loadFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return;

    isRestoring = true;

    const { expenseData: savedExpenses, inputs } = JSON.parse(stored);
    expenseData = savedExpenses || {};

    Object.entries(inputs || {}).forEach(([name, value]) => {
        const input = document.querySelector(
            `.detailing-under-expense input[data-name="${name}"]`
        );
        if (input) input.value = value;
    });

    document.querySelectorAll(".common-main input").forEach(input => {
        updateCategoryTotals.call(input);
    });

    updateBarChart();
    updateDonut();
    updateRightTop3();
    renderTop3Donut();

    isRestoring = false;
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

document
    .querySelectorAll(".detailing-under-expense input")
    .forEach(input => {
        input.addEventListener("input", function () {
            updateCategoryTotals.call(this);
        });
    });


window.addEventListener("DOMContentLoaded", loadFromStorage);



