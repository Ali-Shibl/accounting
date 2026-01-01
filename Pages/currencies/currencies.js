document.addEventListener("DOMContentLoaded", () => {
  const dashboardUser = JSON.parse(localStorage.getItem("dashboardUser"));
  const addCurrencyForm = document.getElementById("addCurrencyForm");

  // حفظ/تعديل العملة
  addCurrencyForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("saveCurrencyBtn");
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> جاري الحفظ...`;

    try {
      const id = document.getElementById("currencyId").value.trim();
      const name = document.getElementById("currencyName").value.trim();
      const symbol = document.getElementById("currencySymbol").value.trim();

      if (!name || !symbol) throw new Error("جميع الحقول مطلوبة!");

      const formData = new FormData();
      if (id) formData.append("CurrencyID", id);
      formData.append("Name", name);
      formData.append("Symbol", symbol);

      const url = id
        ? "https://yourapi.com/UpdateCurrency.php"
        : "https://yourapi.com/AddCurrency.php";

      const res = await fetch(url, {
        method: "POST",
        headers: { token: dashboardUser.Token },
        body: formData
      });

      const response = await res.json();

      if (response.success) {
        Swal.fire("تم!", id ? "تم تعديل العملة بنجاح" : "تم إضافة العملة بنجاح", "success");
        addCurrencyForm.reset();
        bootstrap.Modal.getInstance(document.getElementById('addCurrencyModal')).hide();
        getCurrencies();
      } else {
        throw new Error(response.message || "حدث خطأ");
      }

    } catch (err) {
      Swal.fire({ toast: true, icon: "warning", title: err.message, position: "top-end", showConfirmButton: false, timer: 3000, timerProgressBar: true });
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });

  // جلب العملات
  let dataTable;
  function getCurrencies() {
    const tbody = document.querySelector("#CurrenciesTable tbody");
    tbody.innerHTML = `<tr><td colspan="4" class="text-center py-3">
      <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>
    </td></tr>`;

    fetch("https://yourapi.com/GetCurrencies.php", { method: "GET", headers: { token: dashboardUser.Token } })
      .then(res => res.json())
      .then(result => {
        const data = result.data || [];
        if (data.length === 0) {
          tbody.innerHTML = `<tr><td colspan="4" class="text-center py-3">لا توجد عملات</td></tr>`;
          return;
        }

        const tableData = data.map((item, index) => [
          index + 1,
          item.Name || "",
          item.Symbol || "",
          `<div class="d-flex justify-content-center gap-2">
            <button class="btn btn-sm btn-outline-primary" title="تعديل" onclick='editCurrency(${JSON.stringify(item)})'>
              <i class="fa-solid fa-pen"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" title="حذف" onclick="deleteCurrency('${item.CurrencyID}')">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>`
        ]);

        const columns = [
          { title: "#" },
          { title: "اسم العملة" },
          { title: "رمز العملة" },
          { title: "الإجراءات", className: "text-center", orderable: false }
        ];

        if (!dataTable) {
          dataTable = $('#CurrenciesTable').DataTable({
            data: tableData,
            columns: columns,
            dom: 'Bfrtip',
            responsive: true,
            pageLength: 5,
            buttons: [
              { extend: 'colvis', text: 'اختيار الأعمدة' },
              { extend: 'excelHtml5', text: 'تصدير Excel', exportOptions: { columns: ':visible' } },
              { extend: 'print', text: 'طباعة', exportOptions: { columns: ':visible', stripHtml: false } }
            ],
            language: { url: '//cdn.datatables.net/plug-ins/1.13.6/i18n/ar.json' }
          });
        } else {
          dataTable.clear().rows.add(tableData).draw();
        }
      })
      .catch(err => Swal.fire("خطأ!", "حدث خطأ في الاتصال بالسيرفر", "error"));
  }

  // حذف العملة
  window.deleteCurrency = function(id) {
    Swal.fire({
      title: "تأكيد الحذف",
      text: "هل تريد حذف هذه العملة؟",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "نعم، حذف",
      cancelButtonText: "إلغاء"
    }).then(result => {
      if (result.isConfirmed) {
        const formData = new FormData();
        formData.append("CurrencyID", id);
        fetch("https://yourapi.com/DeleteCurrency.php", { method: "POST", body: formData, headers: { token: dashboardUser.Token } })
          .then(res => res.json())
          .then(response => {
            if (response.success) {
              Swal.fire("تم الحذف!", "تم حذف العملة بنجاح", "success");
              getCurrencies();
            } else Swal.fire("خطأ!", response.message || "لم يتم الحذف", "error");
          })
          .catch(() => Swal.fire("خطأ!", "حدث خطأ في الاتصال بالسيرفر", "error"));
      }
    });
  }

  // تعديل العملة
  window.editCurrency = function(item) {
    const addModalEl = document.getElementById('addCurrencyModal');
    const addModal = new bootstrap.Modal(addModalEl);
    document.getElementById("currencyId").value = item.CurrencyID || "";
    document.getElementById("currencyName").value = item.Name || "";
    document.getElementById("currencySymbol").value = item.Symbol || "";
    addModalEl.querySelector('.modal-title').textContent = "تعديل العملة";
    addModal.show();
  }

  // زر إضافة عملة جديدة
  document.getElementById("addCurrencyBtn").addEventListener("click", () => {
    const addModalEl = document.getElementById('addCurrencyModal');
    const addModal = new bootstrap.Modal(addModalEl);
    addCurrencyForm.reset();
    document.getElementById("currencyId").value = "";
    addModalEl.querySelector('.modal-title').textContent = "إضافة عملة جديدة";
    addModal.show();
  });

  // جلب العملات عند تحميل الصفحة
//   getCurrencies();
});
