document.addEventListener("DOMContentLoaded", () => {
  const phoneInputField = document.querySelector("#phone");
  const iti = window.intlTelInput(phoneInputField, {
    initialCountry: "eg",
    separateDialCode: true,
    preferredCountries: ["eg", "sa", "ae", "us"],
    utilsScript: "https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/18.2.1/js/utils.js",
  });

  const VerifyForm = document.querySelector("#VerifyForm");
  const OtpForm = document.querySelector("#OtpForm");
  const backBtn = document.querySelector("#backToPhone");
  const formTitle = document.querySelector("#formTitle");

  // 🟡 منع إدخال صفر في الرقم المصري
  phoneInputField.addEventListener("input", () => {
    const country = iti.getSelectedCountryData().iso2;
    if (country === "eg") {
      phoneInputField.value = phoneInputField.value.replace(/^0+/, "");
    }
  });

  // ✅ عند التحقق من الرقم
  VerifyForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const nationalNumber = phoneInputField.value.trim();

    if (!nationalNumber) {
    Swal.fire({
  toast: true,
  icon: "warning",
  title: "يرجى إدخال رقم الهاتف",
  position: "top-end",
  showConfirmButton: false,
  timer: 2500,
});

      return;
    }

    if (!iti.isValidNumber()) {
     Swal.fire({
  toast: true,
  icon: "error",
  title: "رقم هاتف غير صالح",
  position: "top-end",
  showConfirmButton: false,
  timer: 2500,
});

      return;
    }
      const dialCode = iti.getSelectedCountryData().dialCode; // كود الدولة
  const fullNumber = `+${dialCode}${nationalNumber}`;      // الرقم الكامل مع الكود

  console.log("Dial Code:", dialCode);
  console.log("National Number:", nationalNumber);
  console.log("Full Number:", fullNumber);

   

    // 🟢 نجاح - عرض إدخال كود OTP
   Swal.fire({
  icon: "success",
  title: "تم إرسال رمز التحقق",
  text: `تم إرسال رمز مكوّن من 6 أرقام إلى ${fullNumber}`,
  showConfirmButton: false,
  timer: 2000,
}).then(() => {
  VerifyForm.classList.add("d-none");
  OtpForm.classList.remove("d-none");
  formTitle.textContent = "أدخل رمز التحقق (OTP)";
});

  });

  // ✅ عند إدخال كود OTP
  OtpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const otp = document.querySelector("#otp").value.trim();

    if (otp.length !== 6) {
      Swal.fire({
  icon: "error",
  title: "رمز غير صالح",
  text: "يرجى إدخال رمز مكون من 6 أرقام بشكل صحيح",
  timer: 2500,
  showConfirmButton: false,
});

      return;
    }
    console.log(otp)

    Swal.fire({
  icon: "success",
  title: "تم تأكيد الرمز بنجاح",
  text: "جاري تحويلك إلى صفحة إعادة تعيين كلمة المرور...",
  showConfirmButton: false,
  timer: 2000,
}).then(() => {
  // 🔁 الانتقال إلى صفحة إعادة تعيين كلمة المرور
  window.location.href = "../forgetpassword/forgetpassword.html";
});


  });

  // 🔙 زر الرجوع لإعادة إدخال الرقم
  backBtn.addEventListener("click", () => {
    OtpForm.classList.add("d-none");
    VerifyForm.classList.remove("d-none");
    formTitle.textContent = "التحقق من الهاتف";
  });
});
