// ================= إضافة مبيعات جديدة =================
const addSaleForm = document.getElementById("addSaleForm");
const submitSaleBtn = addSaleForm.querySelector("button[type='submit']");

addSaleForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // جمع البيانات
  const customer = document.getElementById("saleCustomer").value.trim();
  const date = document.getElementById("saleDate").value;
  const items = document.getElementById("saleItems").value.trim();
  const quantity = document.getElementById("saleQuantity").value;
  const amount = document.getElementById("saleAmount").value;
  const status = document.getElementById("saleStatus").value;

  // التحقق من البيانات
  if (!customer || !date || !items || !quantity || !amount || !status) {
    return Swal.fire("تنبيه", "أدخل جميع بيانات المبيعات", "warning");
  }

  // تحضير FormData لإرسال البيانات
  const formData = new FormData();
  formData.append("customer", customer);
  formData.append("date", date);
  formData.append("items", items);
  formData.append("quantity", quantity);
  formData.append("amount", amount);
  formData.append("status", status);

  try {
    // تعطيل زر الحفظ + إظهار spinner
    submitSaleBtn.disabled = true;
    const originalText = submitSaleBtn.innerHTML;
    submitSaleBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الحفظ...';

    // إرسال البيانات إلى السيرفر
    const res = await fetch("https://qcabs.net/qastaly/DashAPI/AddSales.php", {
      method: "POST",
      headers: {
        token: dashboardUser.Token
      },
      body: formData
    });

    const result = await res.json();

    if (result.success) {
      Swal.fire("تم", "تم حفظ المبيعات بنجاح", "success");
      addSaleForm.reset();
      bootstrap.Modal.getInstance(document.getElementById("addSaleModal")).hide();
      getSales(); // افترض أنها دالة لتحديث جدول المبيعات
    } else {
      throw new Error(result.message || "فشل الحفظ");
    }

  } catch (err) {
    Swal.fire("خطأ", err.message, "error");
  } finally {
    // إعادة تمكين الزر واستعادة نصه الأصلي
    submitSaleBtn.disabled = false;
    submitSaleBtn.innerHTML = originalText;
  }
});
