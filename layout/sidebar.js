document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("sidebarMenu-container");

     const UserList = JSON.parse(localStorage.getItem("dashboardUser"));


  // ===== إنشاء شيمر ديناميكي =====
  function showSkeleton(count = 16) {
    const skeletonHTML = Array.from({ length: count }).map(() => {
      return `<li class="mb-2 placeholder-glow">
                <span class="placeholder col-12 py-2 rounded"></span>
              </li>`;
    }).join("");
    container.innerHTML = `<ul class="list-unstyled text-start">${skeletonHTML}</ul>`;
  }

  // ===== تحميل Sidebar =====
  function loadSidebar() {
    fetch("../../layout/sidebar.html")
      .then(res => res.text())
      .then(html => {
        container.innerHTML = html;

        // ===== تطبيق الصلاحيات بعد تحميل HTML =====
        applySidebarPermissions();
        initSidebarToggle()
        // الصفحة النشطة
        setActiveSidebarLink();

        // تسجيل الخروج
        initLogout();
      })
      .catch(() => {
        container.innerHTML = `<div class="text-danger p-3">فشل تحميل القائمة</div>`;
      });
  }

  // ===== تحقق إذا كان الـ sidebar تم تحميله مسبقًا في الجلسة =====
  if (!sessionStorage.getItem("sidebarLoaded")) {
    showSkeleton();       // عرض الشيمر أول مرة
    loadSidebar();        // تحميل الـ sidebar
    sessionStorage.setItem("sidebarLoaded", "true");
  } else {
    loadSidebar();        // تحميل الـ sidebar مباشرة بدون شيمر
  }

  /* ================= FUNCTIONS ================= */
  // دالة تطبيق الصلاحيات على السايدبار
function applySidebarPermissions() {
  const permissions = UserList?.permissions;

  if (!permissions) return;

  document.querySelectorAll("#sidebarMenu li[data-role]").forEach(li => {
    const role = li.dataset.role;

    if (!permissions[role]) {
      li.remove();
    }
  });
}



  function setActiveSidebarLink() {
    const currentPage = location.pathname.split("/").pop();
    document.querySelectorAll("#sidebar a").forEach(link => {
      if (link.getAttribute("href")?.includes(currentPage)) {
        link.classList.add("active");
      }
    });
  }

  function initSidebarToggle() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  const toggleBtn = document.getElementById('toggleSidebar');

  if (!sidebar || !overlay || !toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('show');
    overlay.classList.toggle('show');
    document.body.style.overflow = sidebar.classList.contains('show') ? 'hidden' : '';
  });

  overlay.addEventListener('click', () => {
    sidebar.classList.remove('show');
    overlay.classList.remove('show');
    document.body.style.overflow = '';
  });
}

function initLogout() {
  document.addEventListener("click", (e) => {
    const logoutBtn = e.target.closest("#logoutBtn");
    if (logoutBtn) {
      e.preventDefault();
      Swal.fire({
        title: "تأكيد تسجيل الخروج",
        text: "هل أنت متأكد أنك تريد تسجيل الخروج؟",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "نعم، سجل الخروج",
        cancelButtonText: "إلغاء"
      }).then((result) => {
        if (result.isConfirmed) {
          // مسح بيانات المستخدم من localStorage
          localStorage.removeItem("dashboardUser");

          // عرض شاشة التحميل
          Swal.fire({
            title: "جاري تسجيل الخروج...",
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading(); // تفعيل التحميل
            }
          });

          // بعد 1.5 ثانية تقريبًا، انتقل للصفحة
          setTimeout(() => {
            window.location.href = "../../index.html";
          }, 1500);
        }
      });
    }
  });
}


});
