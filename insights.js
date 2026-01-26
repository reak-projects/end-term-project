/* =========================
   AUTO ACTIVE SIDEBAR
========================= */
const buttons = document.querySelectorAll('.common-panel');
const currentPage = window.location.pathname.split('/').pop();

buttons.forEach(btn => {
    const link = btn.getAttribute('data-link');

    if (link === currentPage) btn.classList.add('active');

    btn.addEventListener('click', () => {
        if (link && link !== currentPage) {
            window.location.href = link;
        }
    });
});

/* =========================
   DATA READERS (FROM STORAGE)
========================= */
function getTotalIncome() {
    return Number(localStorage.getItem("income-total-v1")) || 0;
}

function getTotalExpense() {
    return Number(localStorage.getItem("TOTAL_SPENT")) || 0;
}

function getTotalBudget() {
    return Number(localStorage.getItem("TOTAL_BUDGET")) || 0;
}

function getInvestmentData() {
    return JSON.parse(localStorage.getItem("investment-category-data")) || {};
}

function getTotalInvestment() {
    return Number(localStorage.getItem("totalInvestment")) || 0;
}

/* =========================
   UI HELPERS
========================= */
function addTip(message) {
    const ul = document.getElementById("smartTips");
    if (!ul) return;

    const li = document.createElement("li");
    li.textContent = message;
    ul.appendChild(li);
}

function addInsight(listId, message) {
    const ul = document.getElementById(listId);
    if (!ul) return;

    const li = document.createElement("li");
    li.textContent = message;
    ul.appendChild(li);
}

/* =========================
   MAIN INSIGHTS LOGIC
========================= */
function renderInsights() {
    const income = getTotalIncome();
    const expense = getTotalExpense();
    const budget = getTotalBudget();
    const investment = getTotalInvestment();

    const savings = income - expense;
    const savingsRate = income ? ((savings / income) * 100).toFixed(1) : 0;

    /* SNAPSHOT */
    document.getElementById("iIncome").textContent = `₹${income}`;
    document.getElementById("iExpense").textContent = `₹${expense}`;
    document.getElementById("iSavings").textContent = `₹${savings}`;
    document.getElementById("iRate").textContent = `${savingsRate}%`;

    /* SPENDING INSIGHTS */
    addInsight(
        "spendingInsights",
        income === 0
            ? "❌ No income found for this period."
            : expense > income
                ? "⚠️ Your expenses are higher than your income this period."
                : "✅ Your expenses are within your income limit."
    );


    /* BUDGET INSIGHTS */
    if (budget === 0) {
        addInsight("budgetInsights", "📌 No budget set.");
    } else if (expense > budget) {
        addInsight(
            "budgetInsights",
            `🚨 Budget exceeded by ₹${expense - budget}.`
        );
    } else {
        addInsight(
            "budgetInsights",
            `🟢 You are within budget. ₹${budget - expense} remaining.`
        );
    }

    /* INVESTMENT INSIGHTS */
    const investmentData = getInvestmentData();
    const categories = Object.keys(investmentData);

    if (categories.length) {
        const hasAnyInvestment = categories.some(
            category => investmentData[category] > 0
        );

        if (!hasAnyInvestment) {
            addInsight(
                "investmentInsights",
                "📉 No investments have been made yet."
            );
        } else {
            const maxCategory = categories.reduce((a, b) =>
                investmentData[a] > investmentData[b] ? a : b
            );

            addInsight(
                "investmentInsights",
                `📊 Highest investment is in ${maxCategory}.`
            );
            addInsight(
                "investmentInsights",
                `💼 Total investment value is ₹${investment}.`
            );
        }
    } else {
        addInsight(
            "investmentInsights",
            "📉 No investment categories available."
        );
    }


    /* SMART TIPS */
    if (savingsRate < 20) addTip("💡 Try to save at least 20% of your income.");
    if (investment === 0 && savings > 0) addTip("📈 Consider investing part of your savings.");
    if (expense > income) addTip("✂️ Reduce discretionary spending.");
    /* FALLBACK SMART TIP */
    const smartTipsList = document.getElementById("smartTips");

    if (smartTipsList.children.length === 0) {
        addTip("🎯 Great job! Your finances are well balanced this month.");
    }


    /* ================= VISUALS ================= */

    // BAR CHART
    const max = Math.max(income, expense) || 1;
    document.getElementById("incomeBar").style.height =
        `${(income / max) * 100}%`;
    document.getElementById("expenseBar").style.height =
        `${(expense / max) * 100}%`;

    // RING
    const ringDeg = Math.min(savingsRate * 3.6, 360);
    const ring = document.getElementById("savingsRing");
    ring.style.background =
        `conic-gradient(#22d3ee ${ringDeg}deg, #1e293b ${ringDeg}deg)`;
    document.getElementById("ringValue").innerText = `${savingsRate}%`;

    // HEALTH SCORE
    let score = 0;
    if (savingsRate >= 20) score += 40;
    if (expense <= income) score += 30;
    if (investment > 0) score += 30;

    document.getElementById("healthScore").innerText = score;
    document.getElementById("scoreText").innerText =
        score >= 80 ? "Excellent financial health 🚀" :
            score >= 50 ? "Good, but can improve 👍" :
                "Needs attention ⚠️";
    /* BALANCE & CASH FLOW INSIGHTS */
    if (income === 0 && expense === 0) {
        addInsight("balanceInsights", "ℹ️ No transactions recorded yet.");
    } else {
        addInsight(
            "balanceInsights",
            `💰 Net balance for this period is ₹${income - expense}.`
        );

        if (expense > income * 0.8) {
            addInsight(
                "balanceInsights",
                "⚠️ High cash outflow detected. Monitor spending closely."
            );
        } else {
            addInsight(
                "balanceInsights",
                "🟢 Cash flow is stable and under control."
            );
        }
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


/* =========================
   INIT
========================= */
window.addEventListener("DOMContentLoaded", renderInsights);
