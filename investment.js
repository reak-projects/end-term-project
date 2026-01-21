document.addEventListener("DOMContentLoaded", () => {

  const INVESTMENT_KEY = "investment-category-data";
  const TOTAL_INVESTMENT_KEY = "totalInvestment";

  function formatUSD(amount) {
    return `$${Number(amount).toLocaleString("en-IN")}`;
  }

  function loadInvestmentCategories() {
    const stored = localStorage.getItem(INVESTMENT_KEY);
    if (!stored) return;

    const data = JSON.parse(stored);
    let totalAssets = 0;

    document.querySelectorAll(".category-list li").forEach(li => {
      const name = li.querySelector("span")?.textContent.trim();
      const valueEl = li.querySelector("strong");
      if (!name || !valueEl) return;

      const amount = Number(data[name]) || 0;
      totalAssets += amount;
      valueEl.textContent = formatUSD(amount);
    });

    // Update UI
    document.querySelector(".ghost-metrics strong").textContent =
      formatUSD(totalAssets);

    document.querySelector(".pos-1 .ticket-amount").textContent =
      formatUSD(totalAssets);

    // ✅ SINGLE SOURCE OF TRUTH
    localStorage.setItem(TOTAL_INVESTMENT_KEY, totalAssets);
  }

  loadInvestmentCategories();

  // Sync across tabs
  window.addEventListener("storage", (e) => {
    if (e.key === INVESTMENT_KEY) {
      loadInvestmentCategories();
    }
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

  /* ======================
   CATEGORY POPUP
====================== */
  const categoryTicket = document.querySelector(".radial-item.pos-6");
  const categoryPanel = document.getElementById("categoryPanel");
  const closeCategory = document.getElementById("closeCategory");

  if (categoryTicket && categoryPanel && closeCategory) {
    categoryTicket.addEventListener("click", () => {
      categoryPanel.classList.remove("hidden");
    });

    closeCategory.addEventListener("click", () => {
      categoryPanel.classList.add("hidden");
    });

    // Click outside to close
    categoryPanel.addEventListener("click", (e) => {
      if (e.target === categoryPanel) {
        categoryPanel.classList.add("hidden");
      }
    });
  }
  /* ======================
     SIDEBAR NAVIGATION
  ====================== */
  const buttons = document.querySelectorAll(".common-panel");
  const currentPage = window.location.pathname.split("/").pop();

  buttons.forEach(btn => {
    const link = btn.getAttribute("data-link");

    if (link === currentPage) {
      btn.classList.add("active");
    }

    btn.addEventListener("click", () => {
      if (!link || link === currentPage) return;
      window.location.href = link;
    });
  });
});
// SAVE total investment for Overview page
localStorage.setItem("totalInvestment", totalAssets);
function loadInvestmentCategories() {
  const stored = localStorage.getItem(INVESTMENT_KEY);
  if (!stored) return;

  const data = JSON.parse(stored);
  let totalAssets = 0;

  document.querySelectorAll(".category-list li").forEach(li => {
    const name = li.querySelector("span")?.textContent.trim();
    const valueEl = li.querySelector("strong");
    if (!name || !valueEl) return;

    const amount = Number(data[name]) || 0;
    totalAssets += amount;
    valueEl.textContent = formatUSD(amount);
  });

  // Update Investment Dashboard UI
  document.querySelector(".ghost-metrics strong").textContent = formatUSD(totalAssets);
  document.querySelector(".pos-1 .ticket-amount").textContent = formatUSD(totalAssets);

  // 👉 SHARE WITH OVERVIEW
  localStorage.setItem("totalInvestment", totalAssets);
}
