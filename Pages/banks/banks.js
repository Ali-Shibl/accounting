document.addEventListener("DOMContentLoaded", () => {

// getbanks()

});

const dashboardUser = JSON.parse(localStorage.getItem("dashboardUser"));





const addForm = document.getElementById("addBankAccountForm");

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();

   const submitBtn = document.getElementById("savebanksBtn");
  const originalBtnText = submitBtn.innerHTML;
  

  submitBtn.disabled = true;
  submitBtn.innerHTML = `
    <span class="spinner-border spinner-border-sm"></span>
    جاري الحفظ...
  `;

  try {
    const id = document.getElementById("banksId").value;
    const name = document.getElementById("bankName").value.trim();
   const accountNumber = document.getElementById("bankAccountNumber").value.trim();
const currency = document.getElementById("currency").value;
const balance = document.getElementById("balance").value;

if (!name || !accountNumber || !currency || !balance) {
  throw new Error("جميع الحقول مطلوبة");
}




    // ✅ تجهيز FormData
    const formData = new FormData();
    if (id) formData.append("banksId", id);
    formData.append("Name", name);
formData.append("AccountNumber", accountNumber);
formData.append("Currency", currency);
formData.append("Balance", balance);


    const url = id
      ? "https://qcabs.net/qastaly/DashAPI/Updatebanks.php"
      : "https://qcabs.net/qastaly/DashAPI/Addbanks.php";

    const res = await fetch(url, {
      method: "POST",
      headers: {
        token: dashboardUser.Token
      },
      body: formData
    });

    const response = await res.json();

    if (!response.success) {
      throw new Error(response.message || "حدث خطأ أثناء الحفظ");
    }

    Swal.fire("تم!", id ? "تم تعديل الحساب بنجاح" : "تم إضافة الحساب بنجاح", "success");

    addForm.reset();
    document.getElementById("banksId").value = "";
    bootstrap.Modal.getInstance(
      document.getElementById("addBankAccountModal")
    ).hide();

    getbanks(); // تحديث القائمة

  } catch (err) {
    Swal.fire({
      toast: true,
      icon: "warning",
      title: err.message,
      position: "top-end",
      showConfirmButton: false,
      timer: 3000
    });
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnText;
  }
});



function showLoader() {
  const tbody = document.querySelector(`#banksTable tbody`);
  tbody.innerHTML = `
    <tr>
      <td colspan="6" class="text-center py-3">
        <div class="spinner-border text-primary"></div>
      </td>
    </tr>`;
}



  // ==================== جلب جميع الحساب البنك ====================
let dataTable;

// ==================== استدعاء الحسابات ====================
function getbanks() {
  showLoader();

  fetch("https://qcabs.net/qastaly/DashAPI/Getbanks.php", {
    method: "GET",
    headers: { token: dashboardUser.Token }
  })
  .then(res => res.json())
  .then(result => {
    const data = result.data || [];

    const tableData = data.map((item, index) => [
      index + 1,
      item.Name,
      item.Code,
      item.Currency || "",
      item.Balance,
      `
      <div class="d-flex justify-content-center gap-2">
        <button class="btn btn-sm btn-outline-primary"
          onclick='editbanks(${JSON.stringify(item)})'>
          <i class="fa-solid fa-pen"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger"
          onclick="deletebanks('${item.banksId}')">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
      `
    ]);

    if (!dataTable) {
      dataTable = $('#banksTable').DataTable({
        data: tableData,
        columns: [
          { title: "#" },
          { title: "اسم البنك" },
          { title: "رقم الحساب" },
          { title: "العملة" },
          { title: "الرصيد" },
          { title: "الإجراءات", orderable: false }
        ],
        responsive: true,
        pageLength: 5,
        dom: 'Bfrtip',
        buttons: [
          { extend: 'colvis', text: 'الأعمدة' },
          { extend: 'excelHtml5', text: 'تصدير Excel' },
          { extend: 'print', text: 'طباعة', stripHtml: false }
        ],
        language: {
          url: '//cdn.datatables.net/plug-ins/1.13.6/i18n/ar.json'
        }
      });
    } else {
      dataTable.clear().rows.add(tableData).draw();
    }
  })
  .catch(() => {
    Swal.fire("خطأ!", "فشل الاتصال بالسيرفر", "error");
  });
}

// ==================== حذف الحساب البنكي ====================
function deletebanks(id) {
  Swal.fire({
    title: "تأكيد الحذف",
    text: "هل تريد حذف هذا الحساب؟",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "نعم، حذف",
    cancelButtonText: "إلغاء"
  }).then(result => {
    if (result.isConfirmed) {
      const formData = new FormData();
      formData.append("banksId", id);

      fetch("https://qcabs.net/qastaly/DashAPI/Deletebanks.php", {
        method: "POST",
        headers: { token: dashboardUser.Token },
        body: formData
      })
      .then(res => res.json())
      .then(res => {
        if (res.success) {
          Swal.fire("تم!", "تم حذف الحساب", "success");
          getbanks();
        } else {
          Swal.fire("خطأ!", res.message, "error");
        }
      });
    }
  });
}

// ==================== تعديل الحساب البنكي ====================
function editbanks(item) {
  const modalEl = document.getElementById("addBankAccountModal");
  const modal = new bootstrap.Modal(modalEl);

  document.getElementById("banksId").value = item.banksId;
  document.getElementById("bankName").value = item.Name;
  document.getElementById("bankAccountNumber").value = item.Code || "";
  document.getElementById("currency").value = item.Currency || "";
  document.getElementById("balance").value = item.Balance || "";

  modalEl.querySelector(".modal-title").textContent = "تعديل الحساب";
  modal.show();
}



const addbanksBtn = document.getElementById("addbanksBtn");

addbanksBtn.addEventListener("click", () => {
  const addModalEl = document.getElementById('addBankAccountModal');
  const addModal = new bootstrap.Modal(addModalEl);

  // إعادة تهيئة الفورم بالكامل
  addForm.reset();
  document.getElementById("banksId").value = ""; // لا يوجد ID → إضافة جديد

  // تغيير عنوان المودال
  addModalEl.querySelector('.modal-title').textContent = "إضافة حساب بنكي";

  addModal.show();
});
