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
const TOTAL_BUDGET_KEY = "TOTAL_BUDGET";
const BUDGET_DATA_KEY = "budget_dashboard_data";
function getAllocatedBudgetTotal() {
    const data = JSON.parse(localStorage.getItem(BUDGET_DATA_KEY)) || {};
    const expenses = data.expenses || {};

    return Object.values(expenses).reduce((sum, arr) => {
        return sum + arr.reduce((a, b) => a + (Number(b) || 0), 0);
    }, 0);
}
function updateOverviewBudgetCard() {
    const totalBudget = Number(localStorage.getItem(TOTAL_BUDGET_KEY)) || 0;
    const allocated = getAllocatedBudgetTotal();
    const remaining = totalBudget - allocated;

    // Amount text (top-right)
    const amountEl = document.querySelector(".budget-amount");
    if (amountEl) {
        amountEl.textContent = `$${totalBudget.toLocaleString("en-IN")}`;
    }

    // Center percentage
    const percent = totalBudget
        ? Math.min(Math.round((allocated / totalBudget) * 100), 100)
        : 0;

    document.querySelector(".donut-center h2").textContent = `${percent}%`;

    // Update donut chart
    budgetDonutChart.data.datasets[1].data = [
        percent,
        100 - percent
    ];
    budgetDonutChart.update();
}


const ctx = document.getElementById('incomeExpenseChart').getContext('2d');

new Chart(ctx, {
    data: {
        labels: [
            'JAN','FEB','MAR','APR','MAY','JUN',
            'JUL','AUG','SEP','OCT','NOV','DEC'
        ],
        datasets: [
            {
                type: 'bar',
                label: 'Income',
                data: [20000, 22000, 25000, 28000, 32000, 33000, 31000, 35000, 36000, 34000, 35000, 38000],
                backgroundColor: 'rgba(72, 98, 255, 0.85)',
                borderRadius: 10,
                barThickness: 18
            },
            {
                type: 'line',
                label: 'Expenses',
                data: [21000, 26000, 23000, 21000, 25000, 24000, 22000, 26000, 24000, 22000, 26000, 24419],
                borderColor: '#ff4fd8',
                backgroundColor: '#ff4fd8',
                tension: 0.45,
                pointRadius: 5,
                pointHoverRadius: 7,
                fill: false
            }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#c7ccff',
                    font: { size: 12 }
                }
            }
        },
        scales: {
            x: {
                ticks: {
                    color: '#9aa0ff'
                },
                grid: {
                    display: false
                }
            },
            y: {
                ticks: {
                    color: '#9aa0ff'
                },
                grid: {
                    color: 'rgba(255,255,255,0.05)'
                }
            }
        }
    }
});
const dctx = document.getElementById("budgetChart").getContext("2d");

const budgetDonutChart = new Chart(dctx, {
    type: "doughnut",
    data: {
        datasets: [
            // background ring
            {
                data: [100],
                backgroundColor: ["rgba(0,0,0,0.45)"],
                borderWidth: 0,
                cutout: "72%",
                radius: "100%"
            },
            // actual data (dynamic)
            {
                data: [0, 100],
                backgroundColor: [
                    "#ff4fd8",   // allocated
                    "rgba(255,255,255,0.08)" // remaining
                ],
                borderWidth: 0,
                cutout: "78%",
                radius: "90%"
            }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: { enabled: false }
        }
    }
});
window.addEventListener("DOMContentLoaded", () => {
    updateOverviewBudgetCard();
});

// Live update if Budget page is open in another tab
window.addEventListener("storage", (e) => {
    if (e.key === TOTAL_BUDGET_KEY || e.key === BUDGET_DATA_KEY) {
        updateOverviewBudgetCard();
    }
});

const ictx = document.getElementById('investChart').getContext('2d');

new Chart(ictx, {
  type: 'doughnut',
  data: {
    labels: [
      'Stocks','Funds','ETFs','Deposit',
      'Gold','Crypto','Real Estate'
    ],
    datasets: [{
      data: [22, 14, 12, 10, 9, 23, 10],
      backgroundColor: [
        '#7b7bffaa',
        '#1fd2ff91',
        '#5b9cff',
        '#3c4cff85',
        '#f5c54294',
        '#ff4fd9b5',
        '#f6737bff'
      ],
      borderWidth: 0,
      hoverOffset: 10
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    rotation: -90,
    circumference: 180,
    cutout: '70%',
    radius: '85%',
    animation: {
      animateRotate: true,
      duration: 1600,
      easing: 'easeOutQuart'
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        backgroundColor: 'rgba(20,30,90,0.95)',
        titleColor: '#fff',
        bodyColor: '#c7ccff'
      }
    }
  }
});
const gctx = document.getElementById('goalsChart').getContext('2d');

new Chart(gctx, {
  type: 'doughnut',
  data: {
    datasets: [
      // Goal 1 (outer)
      {
        data: [98, 2],
        backgroundColor: ['#ff5be4ff', 'rgba(255,255,255,0.08)'],
        borderWidth: 1,
        radius: '95%',
        cutout: '85%'
      },
      // Goal 2
      {
        data: [92, 8],
        backgroundColor: ['#4f6bff', 'rgba(255,255,255,0.08)'],
        borderWidth: 1,
        radius: '85%',
        cutout: '70%'
      },
      // Goal 3
      {
        data: [86, 14],
        backgroundColor: ['#44bf5cff', 'rgba(255,255,255,0.08)'],
        borderWidth: 1,
        radius: '75%',
        cutout: '65%'
      },
      // Goal 4 (inner)
      {
        data: [78, 22],
        backgroundColor: ['#bbd71bff', 'rgba(255,255,255,0.08)'],
        borderWidth: 1,
        radius: '60%',
        cutout: '65%'
      }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    rotation: -90,
    circumference: 300,   // NOT full circle → matches screenshot
    animation: {
      animateRotate: true,
      duration: 1600,
      easing: 'easeOutQuart'
    },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false }
    }
  }
});
const EXPENSE_NAME_TO_CATEGORY = {
    // Housing & Utilities
    "Rent": "basic-living",
    "Electricity Bill": "basic-living",
    "Water Bill": "basic-living",
    "Internet": "basic-living",

    // Food
    "Groceries": "food",
    "Snacks": "food",
    "Dine Out": "food",

    // Investment
    "Stocks": "investment",
    "Mutual-funds": "investment",
    "ETFs": "investment",
    "Fixed-Deposit": "investment",
    "Gold": "investment",
    "Crypto": "investment",
    "Real Estate": "investment",

    // Health
    "Regular Checkup": "health",
    "Medicines": "health",
    "Doctor Checkup": "health",

    // Lifestyle
    "Movie": "entertainment",
    "Gifts": "entertainment",
    "Shopping": "entertainment",
    "Game": "entertainment",

    // Education
    "Books": "education",
    "Tuition": "education",
    "Stationery": "education",

    // Transport
    "Bus": "transport",
    "Metro Pass": "transport",
    "Fuel": "transport",
    "Vehicle Maintenance": "transport"
};

const STORAGE_KEY = "expense-tracker-data-v1";

/* ==========================
   LOAD TOTAL BALANCE (FROM BALANCE DASHBOARD)
========================== */
const BALANCE_KEY = "personal-balance-v1";

function loadOverviewBalance() {
    const balances = JSON.parse(localStorage.getItem(BALANCE_KEY)) || {};

    const total = Object.values(balances).reduce((a, b) => a + b, 0);

    const el = document.getElementById("overviewTotalBalance");
    if (el) {
        el.textContent = `$${total.toLocaleString("en-IN")}`;
    }
}
function loadExpenseSummary() {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    const inputs = stored.inputs || {};

    document.querySelectorAll(".summary li").forEach(li => {
        const label = li.childNodes[0].textContent.trim();

        // Get exact item value
        const value = Number(inputs[label]) || 0;

        li.querySelector("span").textContent =
            `$${value.toLocaleString("en-IN")}`;
    });
}


/* ==========================
   LOAD FINANCIAL GOAL TOTAL (FROM INCOME)
========================== */
const INCOME_TOTAL_KEY = "income-total-v1";

function loadFinancialGoalTotal() {
    const totalIncome = Number(localStorage.getItem(INCOME_TOTAL_KEY)) || 0;

    const el = document.getElementById("overviewFinancialGoal");
    if (el) {
        el.textContent = `$${totalIncome.toLocaleString()}`;
    }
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

document.addEventListener("DOMContentLoaded", () => {
  const investEl = document.querySelector(".invest-amount");
  const storedInvestment = localStorage.getItem("totalInvestment");

  if (investEl && storedInvestment !== null) {
    investEl.textContent = `$${Number(storedInvestment).toLocaleString()}`;
  }

  // Live update if investment page changes in another tab
  window.addEventListener("storage", (e) => {
    if (e.key === "totalInvestment" && investEl) {
      investEl.textContent = `$${Number(e.newValue).toLocaleString()}`;
    }
  });
});
window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
        loadExpenseSummary();
    }
});


window.addEventListener("DOMContentLoaded", () => {
    loadOverviewBalance();
    loadExpenseSummary();
    loadFinancialGoalTotal();
});
