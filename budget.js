/* =========================
   STORAGE KEYS
========================= */
const STORAGE_KEY = "budget_dashboard_data";

/* =========================
   LOAD / SAVE
========================= */
function loadData() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
        budget: 0,
        expenses: {}
    };
}

function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let appData = loadData();

/* =========================
   AUTO ACTIVE SIDEBAR
========================= */
document.querySelectorAll(".common-panel").forEach(btn => {
    const link = btn.getAttribute("data-link");
    const currentPage = window.location.pathname.split("/").pop();

    if (link === currentPage) btn.classList.add("active");

    btn.addEventListener("click", () => {
        if (link && link !== currentPage) window.location.href = link;
    });
});

/* =========================
   MODAL LOGIC
========================= */
const expenseCards = document.querySelectorAll(".expense-card");
const overlay = document.querySelector(".expense-overlay");
const closeBtn = document.querySelector(".close-btn");
const sections = document.querySelectorAll(".common-main");

expenseCards.forEach(card => {
    card.addEventListener("click", () => {
        sections.forEach(s => s.classList.remove("active"));

        const target = document.querySelector(
            `.common-main[data-category="${card.dataset.category}"]`
        );

        if (target) {
            target.classList.add("active");
            overlay.classList.add("active");
            document.body.style.overflow = "hidden";
        }
    });
});

closeBtn?.addEventListener("click", closeModal);
overlay?.addEventListener("click", e => {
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
   CATEGORY TOTALS
========================= */
function updateCategoryTotals(input) {
    const box = input.closest(".common-main");
    if (!box) return;

    const category = box.dataset.category;
    let total = 0;

    box.querySelectorAll("input").forEach(inp => {
        total += Number(inp.value) || 0;
    });

    box.querySelector(".total-value").textContent = total;

    document.querySelector(
        `.expense-card[data-category="${category}"] h4`
    ).textContent = formatCurrency(total);
}

/* =========================
   BUDGET
========================= */
const budgetInput = document.querySelector(".budget-right input");
const remainingAmount = document.querySelector(".remaining-amount");
const progressFill = document.querySelector(".budget-progress-fill");
const setBudgetBtn = document.querySelector(".set-budget-btn");

let totalBudget = appData.budget || 0;
let spent = 0;

if (budgetInput) budgetInput.value = totalBudget;

setBudgetBtn?.addEventListener("click", () => {
    totalBudget = Number(budgetInput.value) || 0;
    appData.budget = totalBudget;
    saveData(appData);
    localStorage.setItem("TOTAL_BUDGET", totalBudget);
    updateBudgetUI();
    updateIncomeVsBudgetChart();

});
function getCategoryBudgetTotal() {
    return Object.values(appData.expenses || {}).reduce((sum, arr) => {
        return sum + arr.reduce((a, b) => a + (Number(b) || 0), 0);
    }, 0);
}

function updateBudgetUI() {
    const totalBudget = Number(localStorage.getItem("TOTAL_BUDGET")) || 0;
 const allocated = getCategoryBudgetTotal();
    const remaining = totalBudget - allocated;

    remainingAmount.textContent = formatCurrency(Math.max(remaining, 0));

    const percent = totalBudget
        ? Math.min((allocated / totalBudget) * 100, 100)
        : 0;

    progressFill.style.width = `${percent}%`;
}


/* =========================
   CATEGORY GRAPH
========================= */
const categoryLabels = {
    "basic-living": "Living",
    "transport": "Transport",
    "food": "Food",
    "education": "Education",
    "entertainment": "Fun",
    "health": "Health",
    "investment": "Investment"
};

function getCategoryTotals() {
    const totals = {};

    document.querySelectorAll(".common-main").forEach(section => {
        let sum = 0;
        section.querySelectorAll("input").forEach(inp => {
            sum += Number(inp.value) || 0;
        });
        totals[section.dataset.category] = sum;
    });

    return totals;
}

function renderCategoryGraph() {
    const graph = document.getElementById("categoryGraph");
    if (!graph) return;

    const totals = getCategoryTotals();
    const max = Math.max(...Object.values(totals), 1);

    graph.innerHTML = "";

    Object.entries(totals).forEach(([cat, val]) => {
        graph.innerHTML += `
            <div class="category-bar">
                <div class="category-name">${categoryLabels[cat]}</div>
                <div class="bar-track">
                    <div class="bar-fill" style="width:${(val / max) * 100}%"></div>
                </div>
                <div class="category-amount">${formatCurrency(val)}</div>
            </div>
        `;
    });
}

/* =========================
   INPUT HANDLING + STORAGE
========================= */
document.querySelectorAll(".common-main").forEach(section => {
    const category = section.dataset.category;

    section.querySelectorAll("input").forEach((input, idx) => {
        // Restore saved values
        if (appData.expenses?.[category]?.[idx]) {
            input.value = appData.expenses[category][idx];
        }

        input.addEventListener("input", () => {
            appData.expenses[category] ??= [];
            appData.expenses[category][idx] = Number(input.value) || 0;

            saveData(appData);

            updateCategoryTotals(input);
            updateBudgetUI();
            renderCategoryGraph();
        });
    });
});
/* =========================
   EXPENSE VS BUDGET (CROSS PAGE)
========================= */
const expBudCtx = document.getElementById("expenseVsBudgetChart");
let expBudChart = null;

function initExpenseVsBudgetChart() {
    if (!expBudCtx) return;

    expBudChart = new Chart(expBudCtx, {
        type: "bar",
        data: {
            labels: ["Budget", "Expenses"],
            datasets: [{
                label: "Amount ₹",
                data: [0, 0],
                backgroundColor: ["#00f2ff", "#ff5c5c"],
                borderRadius: 10
            }]
        },
        options: {
            responsive: true,
            scales: {
                x: { ticks: { color: "white" } },
                y: {
                    beginAtZero: true,
                    ticks: { color: "white" }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}
function updateExpenseVsBudgetChartFromStorage() {
    if (!expBudChart) return;

    const budget = Number(localStorage.getItem("TOTAL_BUDGET")) || 0;
    const spent  = Number(localStorage.getItem("TOTAL_SPENT")) || 0;

    expBudChart.data.datasets[0].data = [budget, spent];
    expBudChart.update();
}
const INCOME_TOTAL_KEY = "income-total-v1";
const TOTAL_BUDGET_KEY = "TOTAL_BUDGET";
const incomeBudgetCtx = document.getElementById("incomeVsBudgetChart");
let incomeBudgetChart = null;

function initIncomeVsBudgetChart() {
    if (!incomeBudgetCtx) return;

    incomeBudgetChart = new Chart(incomeBudgetCtx, {
        type: "bar",
        data: {
            labels: ["Income", "Budget"],
            datasets: [{
                label: "Amount ₹",
                data: [0, 0],
                backgroundColor: ["#4caf50", "#00f2ff"],
                borderRadius: 10
            }]
        },
        options: {
            responsive: true,
            scales: {
                x: { ticks: { color: "white" } },
                y: {
                    beginAtZero: true,
                    ticks: { color: "white" }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}
function updateIncomeVsBudgetChart() {
    if (!incomeBudgetChart) return;

    const income = Number(localStorage.getItem(INCOME_TOTAL_KEY)) || 0;
    const budget = Number(localStorage.getItem(TOTAL_BUDGET_KEY)) || 0;

    incomeBudgetChart.data.datasets[0].data = [income, budget];
    incomeBudgetChart.update();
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

/* =========================
   INITIAL RENDER
========================= */
document.querySelectorAll(".common-main input").forEach(input => {
    updateCategoryTotals(input);
});

updateBudgetUI();
renderCategoryGraph();
window.addEventListener("DOMContentLoaded", () => {
    initExpenseVsBudgetChart();
    updateBudgetUI();
    updateExpenseVsBudgetChartFromStorage();
    initIncomeVsBudgetChart();
    updateIncomeVsBudgetChart();
});

