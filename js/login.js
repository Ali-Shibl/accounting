document.addEventListener("DOMContentLoaded", () => {


// const dashboardUser = localStorage.getItem("dashboardUser");

// if (dashboardUser) {
//   window.location.href = "Pages/home.html";
// }


history.pushState(null, null, location.href);
window.onpopstate = function () {
  history.go(1);
};



 const passInput = document.getElementById("passwordInput");
  const toggle = document.getElementById("togglePass");

  toggle.addEventListener("click", () => {
    const isHidden = passInput.type === "password";
    passInput.type = isHidden ? "text" : "password";
    toggle.classList.toggle("fa-eye");
    toggle.classList.toggle("fa-eye-slash");
  });




  const phoneInputField = document.querySelector("#phone");
  const iti = window.intlTelInput(phoneInputField, {
    initialCountry: "eg",
    separateDialCode: true,
    preferredCountries: ["eg", "sa", "ae", "us"],
    utilsScript:
      "https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/18.2.1/js/utils.js",
  });

  const loginForm = document.querySelector("#loginForm");

  // 🟡 منع إدخال 0 في بداية الرقم المصري
  phoneInputField.addEventListener("input", () => {
    const country = iti.getSelectedCountryData().iso2;
    if (country === "eg") {
      // لو بدأ الرقم بـ 0 نحذفه فورًا
      phoneInputField.value = phoneInputField.value.replace(/^0+/, "");
    }
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const countryData = iti.getSelectedCountryData();
    const dialCode = countryData.dialCode; // 📞 كود الدولة (بدون +)
    const nationalNumber = phoneInputField.value.trim(); // 📱 الرقم داخل الدولة
    const fullNumber = iti.getNumber(); // ✅ الرقم كامل بصيغة +2011xxxxxxx
    const password = document.querySelector("#passwordInput").value.trim();

    // 🟥 تحقق من الحقول الفارغة
    if (!nationalNumber || !password) {
Swal.fire({
  toast: true,
  icon: "warning",
  title: "يرجى إدخال رقم الهاتف وكلمة المرور",
  position: "top-end", // يمكنك تغييره إلى "top" أو "bottom" أو "bottom-end"
  showConfirmButton: false,
  timer: 3000, // يختفي بعد 3 ثوانٍ
  timerProgressBar: true,
});


      return;
    }

    // 🟥 تحقق من صحة الرقم
    if (!iti.isValidNumber()) {
Swal.fire({
  toast: true,
  icon: "error",
  title: "رقم الهاتف غير صحيح",
  text: "يرجى إدخال رقم هاتف صالح",
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
});


      return;
    }

    console.log(fullNumber ,nationalNumber ,dialCode , password)

    // ✅ نجاح
Swal.fire({
  toast: true,
  icon: "success",
  title: "تم تسجيل الدخول بنجاح",
  html: `<b>الرقم الكامل:</b> ${fullNumber}`,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: "#f9f9f9ff", // أخضر فاتح
});
 window.location.href ="Pages/dashboard/dashboard.html"


  });
});
