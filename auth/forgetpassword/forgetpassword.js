document.addEventListener("DOMContentLoaded", () => {

document.querySelectorAll('.togglePass').forEach((icon, index) => {
  icon.addEventListener('click', () => {
    // input المقابل (بما إنهم بنفس الترتيب في نفس ال div)
    const input = icon.previousElementSibling;
    
    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";

    icon.classList.toggle("fa-eye");
    icon.classList.toggle("fa-eye-slash");
  });
});




  const form = document.querySelector("#forgetpasswordForm");
  const password = document.querySelector("#password");
  const confirmPassword = document.querySelector("#confirmpassword");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const pass = password.value.trim();
    const confirm = confirmPassword.value.trim();

    // 🔴 تحقق أن الحقول غير فارغة
    if (!pass || !confirm) {
Swal.fire({
  icon: "warning",
  title: "حقول ناقصة",
  text: "من فضلك املأ حقلي كلمة المرور",
  toast: true,
  position: "top-end",
  timer: 2500,
  showConfirmButton: false,
});

      return;
    }



    // 🔴 تحقق من التطابق
    if (pass !== confirm) {
      Swal.fire({
  icon: "error",
  title: "كلمتا المرور غير متطابقتين",
  text: "يرجى التأكد من أن كلمتي المرور متطابقتان",
  toast: true,
  position: "top-end",
  timer: 2500,
  showConfirmButton: false,
});

      return;
    }
    console.log(pass , confirm)

   // ✅ نجاح التغيير
Swal.fire({
  icon: "success",
  title: "تم تغيير كلمة المرور بنجاح",
  text: "يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة",
  showConfirmButton: false,
  timer: 2000,
}).then(() => {
  // 🔁 توجيه المستخدم إلى صفحة تسجيل الدخول بعد النجاح
  window.location.href = "../../index.html"; // غيّر المسار حسب مكان صفحة تسجيل الدخول
});

  });
});
