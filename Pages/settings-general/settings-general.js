let isDark = localStorage.getItem("darkMode") === "true";

const lightBtn = document.getElementById("lightModeBtn");
const darkBtn  = document.getElementById("darkModeBtn");

function applyTheme() {
  document.documentElement.classList.toggle("dark-mode", isDark);
  document.documentElement.classList.toggle("light-mode", !isDark);
}

function updateUI() {
  if (isDark) {
    darkBtn.classList.add("active");
    lightBtn.classList.remove("active");

    darkBtn.querySelector(".check").className =
      "fa-solid fa-circle-check check";
    lightBtn.querySelector(".check").className =
      "fa-regular fa-circle check";
  } else {
    lightBtn.classList.add("active");
    darkBtn.classList.remove("active");

    lightBtn.querySelector(".check").className =
      "fa-solid fa-circle-check check";
    darkBtn.querySelector(".check").className =
      "fa-regular fa-circle check";
  }

  localStorage.setItem("darkMode", isDark);
  applyTheme();
}

// Events
lightBtn.addEventListener("click", () => {
  isDark = false;
  updateUI();
});

darkBtn.addEventListener("click", () => {
  isDark = true;
  updateUI();
});

// Init on load
updateUI();


// الاعدادت العامة
  const form = document.getElementById("generalSettingsForm");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    try {
      const companyName = document.getElementById("companyName").value.trim();
      const taxNumber   = document.getElementById("taxNumber").value.trim();
      const phone       = document.getElementById("phone").value.trim();
      const email       = document.getElementById("email").value.trim();
      const address     = document.getElementById("address").value.trim();
      const fiscalYear  = document.getElementById("fiscalYear").value.trim();

      // 🛑 Validation
      if (!companyName) throw new Error("اسم الشركة مطلوب");
      if (!taxNumber) throw new Error("رقم الضريبة مطلوب");
      if (!/^\d+$/.test(taxNumber)) throw new Error("رقم الضريبة يجب أن يكون أرقام فقط");

      if (!phone) throw new Error("رقم الهاتف مطلوب");
      if (!/^\d{10,15}$/.test(phone)) throw new Error("رقم الهاتف غير صحيح");

      if (!email) throw new Error("البريد الإلكتروني مطلوب");
      if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("البريد الإلكتروني غير صحيح");

      if (!address) throw new Error("العنوان مطلوب");

      if (!fiscalYear) throw new Error("السنة المالية مطلوبة");
      if (!/^\d{4}$/.test(fiscalYear)) throw new Error("السنة المالية يجب أن تكون 4 أرقام");

      // ✅ Success
      Swal.fire({
        toast: true,
        icon: "success",
        title: "تم حفظ الإعدادات بنجاح",
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      });

      // هنا ممكن تبعت البيانات للـ API
      form.reset();

    } catch (err) {
      Swal.fire({
        toast: true,
        icon: "warning",
        title: err.message,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      });
    }
  });

// مستخدمين

  const addUserForm = document.getElementById("addUserForm");

  addUserForm.addEventListener("submit", function (e) {
    e.preventDefault();

    try {
      const name  = document.getElementById("userName").value.trim();
      const email = document.getElementById("userEmail").value.trim();

      // 🛑 Validation
      if (!name) throw new Error("الاسم مطلوب");
      if (name.length < 3) throw new Error("الاسم يجب ألا يقل عن 3 أحرف");

      if (!email) throw new Error("البريد الإلكتروني مطلوب");
      if (!/^\S+@\S+\.\S+$/.test(email))
        throw new Error("صيغة البريد الإلكتروني غير صحيحة");

      // ✅ Success
      Swal.fire({
        toast: true,
        icon: "success",
        title: "تم إضافة المستخدم بنجاح",
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      });

      // هنا ترسل البيانات للـ API
      addUserForm.reset();

      // إغلاق المودال بعد النجاح
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("addUserModal")
      );
      modal.hide();

    } catch (err) {
      Swal.fire({
        toast: true,
        icon: "warning",
        title: err.message,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      });
    }
  });

