/********************************
 * فحص تسجيل الدخول
 ********************************/
function getDashboardUser() {
  const user = localStorage.getItem("dashboardUser");
  return user ? JSON.parse(user) : null;
}

function checkLogin() {
  const dashboardUser = getDashboardUser();
  if (!dashboardUser) {
    window.location.replace("../../index.html");
  }
}

// أول تحميل
// checkLogin();

// عند الرجوع Back / Forward
window.addEventListener("pageshow", (e) => {
  if (e.persisted) checkLogin();
});


/********************************
 * خريطة الصفحات ↔ الصلاحيات
 ********************************/
const pagePermissionsMap = {
  // Dashboard
  "dashboard.html": "dashboard",

  // Settings
  "settings-general.html": "settings",
  "branches.html": "settings",
  "currencies.html": "settings",
  "permissions.html": "settings",

  // Accounts
  "accounts.html": "accounts",

  // Banks & Funds
  "banks.html": "banks",
  "cashPayment.html": "banks",
  "cashReceipt.html": "banks",
  "bankDeposit.html": "banks",
  "bankWithdrawal.html": "banks",
  "incomingChecks.html": "banks",
  "outgoingChecks.html": "banks",
  "incomingTransfers.html": "banks",
  "outgoingTransfers.html": "banks",
  "fundsTransfer.html": "banks",
  "banksTransfer.html": "banks",
  "bankFundsReports.html": "banks",

  // Categories
  "categories.html": "categories",

  // Purchases
  "purchases.html": "purchases",

  // Sales
  "sales.html": "sales",

  // Warehouses
  "warehouses.html": "warehouses",

  // Returns
  "returns.html": "returns",

  // HR
  "hr.html": "hr",
  "advances.html": "hr",
  "managements.html": "hr",
  "departments.html": "hr",
  "jobs.html": "hr",
  "work-periods.html": "hr",
  "fingerprint-machine.html": "hr",
  "attendance.html": "hr",
  "vacations.html": "hr",
  "leaves.html": "hr",
  "salaries.html": "hr",

  // Reports
  "reports.html": "reports",

  // Assets
  "FixedAssets.html": "assets",

  // Manufacturing
  "manufacturing.html": "manufacturing",
};



/********************************
 * جلب اسم الصفحة الحالية
 ********************************/
function getCurrentPage() {
  return window.location.pathname.split("/").pop();
}


/********************************
 * حماية الصفحة حسب الصلاحية
 ********************************/
function protectCurrentPage() {
  const dashboardUser = getDashboardUser();
  if (!dashboardUser) return;

  const currentPage = getCurrentPage();
  const requiredRole = pagePermissionsMap[currentPage];

  // الصفحة مش محتاجة صلاحية
  if (!requiredRole) return;

  // الصلاحية غير موجودة
  if (
    !dashboardUser.permissions ||
    !dashboardUser.permissions[requiredRole] ||
    dashboardUser.permissions[requiredRole] === 0
  ) {
    window.location.replace("../403/403.html");
  }
}


/********************************
 * تشغيل حماية الصلاحيات
 ********************************/
document.addEventListener("DOMContentLoaded", () => {
  // protectCurrentPage();
});





document.querySelectorAll('input[type="number"]').forEach(input => {
  input.addEventListener("keydown", function (e) {
    // لو المستخدم حاول يكتب سالب (-) أو e أو E → نمنع الإدخال
    if (e.key === '-' || e.key === 'e' || e.key === 'E') {
      e.preventDefault();
    }
  });

  // كمان نتأكد من القيم المدخلة (عشان النسخ/اللصق)
  input.addEventListener("input", function () {
    if (this.value < 0) this.value = '';
  });
});
