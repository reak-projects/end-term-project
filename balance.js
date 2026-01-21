/* ==========================
   PANEL ACTIVE STATE
========================== */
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


/* ==========================
   STORAGE
========================== */
const BALANCE_KEY = "personal-balance-v1";
const balances = JSON.parse(localStorage.getItem(BALANCE_KEY)) || {};
const MAX_BALANCE = 100000;

/* ==========================
   HELPERS
========================== */
function saveBalances() {
    localStorage.setItem(BALANCE_KEY, JSON.stringify(balances));
}

function updateTotalBalance() {
    const total = Object.values(balances).reduce((a, b) => a + b, 0);
    document.getElementById("totalBalance").textContent =
        `₹${total.toLocaleString("en-IN")}`;
}


function generateInsights() {
    let insight = "All balances look healthy 👍";
    let health = "Financial health looks stable";
    let color = "#00ff9c";

    if ((balances.cash || 0) > 30000) {
        insight = "⚠ Cash holding is too high. Consider investing.";
        health = "Too much idle cash";
        color = "#ffd966";
    }

    if ((balances.credit || 0) > 50000) {
        insight = "⚠ Credit card dues are high. Reduce liabilities.";
        health = "High liabilities";
        color = "#ff4b5c";
    }

    if ((balances.bank || 0) < 5000) {
        insight = "⚠ Bank balance is low. Maintain emergency funds.";
        health = "Low emergency buffer";
        color = "#ff9f1a";
    }

    document.getElementById("insightBox").textContent = insight;
    document.getElementById("healthText").textContent = health;

    const dot = document.querySelector(".health-indicator .dot");
    if (dot) {
        dot.style.background = color;
        dot.style.boxShadow = `0 0 10px ${color}`;
    }
}


function categoryGradient(category) {
    return {
        bank: "linear-gradient(145deg,#1a2a6c,#2a5298)",
        cash: "linear-gradient(145deg,#0f9b0f,#1aff1a)",
        wallet: "linear-gradient(145deg,#8360c3,#2ebf91)",
        credit: "linear-gradient(145deg,#ff416c,#ff4b2b)"
    }[category] || "linear-gradient(145deg,#6e72c5,#020b31)";
}

/* ==========================
   INIT TICKETS
========================== */
document.querySelectorAll(".balance-ticket").forEach(ticket => {
    const category = ticket.dataset.category;
    const input = ticket.querySelector("input");
    const ctx = ticket.querySelector(".mini-chart");

    ticket.style.background = categoryGradient(category);

    input.value = balances[category] || "";

    const chart = new Chart(ctx, {
        type: "doughnut",
        data: {
            datasets: [{
                data: [
                    balances[category] || 0,
                    Math.max(MAX_BALANCE - (balances[category] || 0), 0)
                ],
                backgroundColor: ["#ffffff", "#00000033"],
                borderWidth: 0
            }]
        },
        options: {
            cutout: "75%",
            plugins: { legend: { display: false } }
        }
    });

    input.addEventListener("input", () => {
        const value = Number(input.value) || 0;
        balances[category] = value;

        chart.data.datasets[0].data = [
            value,
            Math.max(MAX_BALANCE - value, 0)
        ];
        chart.update();

        saveBalances();
        updateTotalBalance();
        generateInsights();
         updateDistribution(balances); 
    });
});
/* ======================
   MONTH IN-PROGRESS ALERT
====================== */
document.querySelectorAll(".month-container, .months").forEach(el => {
  el.addEventListener("click", (e) => {
    e.stopPropagation(); // prevent double firing
    alert("🚧 The Month panel is in progress. Please check back soon!");
  });
});


/* ==========================
   INITIAL UI RESTORE
========================== */
function updateDistribution(balances) {
    const total = Object.values(balances).reduce((a, b) => a + b, 0) || 1;

    const map = {
        bank: balances.bank || 0,
        cash: balances.cash || 0,
        wallet: balances.wallet || 0,
        credit: balances.credit || 0
    };
    

    Object.keys(map).forEach(key => {
        const el = document.querySelector(`.fill.${key}`);
        if (!el) return;

        el.style.width = (map[key] / total * 100) + "%";
    });
}

updateTotalBalance();
generateInsights();
updateDistribution(balances);