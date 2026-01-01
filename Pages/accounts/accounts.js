document.addEventListener("DOMContentLoaded", () => {

// getAccounts()

});

const dashboardUser = JSON.parse(localStorage.getItem("dashboardUser"));





const addForm = document.getElementById("addAccountForm");

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();

   const submitBtn = document.getElementById("saveAccountBtn");
  const originalBtnText = submitBtn.innerHTML;
  

  submitBtn.disabled = true;
  submitBtn.innerHTML = `
    <span class="spinner-border spinner-border-sm"></span>
    جاري الحفظ...
  `;

  try {
    const id = document.getElementById("AccountId").value;
    const name = document.getElementById("accountName").value.trim();
    const code = document.getElementById("accountCode").value.trim();
    const balance = document.getElementById("accountBranch").value.trim();
    const type = document.getElementById("accountType").value;

    // ✅ Validation
    if (!name || !code || !balance || !type) {
      throw new Error("جميع الحقول مطلوبة");
    }
    if (isNaN(balance)) {
  throw new Error("الرصيد يجب أن يكون رقم");
    }


    // ✅ تجهيز FormData
    const formData = new FormData();
    if (id) formData.append("AccountId", id);
    formData.append("Name", name);
    formData.append("Code", code);
    formData.append("Balance", balance);
    formData.append("Type", type);

    const url = id
      ? "https://qcabs.net/qastaly/DashAPI/UpdateAccount.php"
      : "https://qcabs.net/qastaly/DashAPI/AddAccount.php";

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
    document.getElementById("AccountId").value = "";
    bootstrap.Modal.getInstance(
      document.getElementById("addAccountModal")
    ).hide();

    getAccounts(); // تحديث القائمة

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
  const tbody = document.querySelector(`#AccountsTable tbody`);
  tbody.innerHTML = `
    <tr>
      <td colspan="6" class="text-center py-3">
        <div class="spinner-border text-primary"></div>
      </td>
    </tr>`;
}



  // ==================== جلب جميع الأقسام ====================
let dataTable;

function getAccounts() {
  showLoader();

  fetch("https://qcabs.net/qastaly/DashAPI/GetAccounts.php", {
    method: "GET",
    headers: { token: dashboardUser.Token }
  })
  .then(res => res.json())
  .then(result => {
    const data = result.data || [];

    const tableData = data.map((item, index) => {

      const typeBadge =
        item.Type === "مدين"
          ? `<span class="badge bg-success">مدين</span>`
          : `<span class="badge bg-warning text-dark">دائن</span>`;

      return [
        index + 1,
        item.Name,
        item.Code,
        typeBadge,
        item.Balance,
        `
        <div class="d-flex justify-content-center gap-2">
          <button class="btn btn-sm btn-outline-primary"
            onclick='editAccount(${JSON.stringify(item)})'>
            <i class="fa-solid fa-pen"></i>
          </button>

          <button class="btn btn-sm btn-outline-danger"
            onclick="deleteAccount('${item.AccountId}')">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
        `
      ];
    });

    if (!dataTable) {
      dataTable = $('#AccountsTable').DataTable({
        data: tableData,
        columns: [
          { title: "#" },
          { title: "اسم الحساب" },
          { title: "الرمز" },
          { title: "النوع" },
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


  // ==================== حذف قسم ====================
function deleteAccount(id) {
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
      formData.append("AccountId", id);

      fetch("https://qcabs.net/qastaly/DashAPI/DeleteAccount.php", {
        method: "POST",
        headers: { token: dashboardUser.Token },
        body: formData
      })
      .then(res => res.json())
      .then(res => {
        if (res.success) {
          Swal.fire("تم!", "تم حذف الحساب", "success");
          getAccounts();
        } else {
          Swal.fire("خطأ!", res.message, "error");
        }
      });
    }
  });
}




  // ==================== تعديل قسم ====================


function editAccount(item) {
  const modalEl = document.getElementById("addAccountModal");
  const modal = new bootstrap.Modal(modalEl);

  document.getElementById("AccountId").value = item.AccountId;
  document.getElementById("accountName").value = item.Name;
  document.getElementById("accountCode").value = item.Code;
  document.getElementById("accountBranch").value = item.Balance;
  document.getElementById("accountType").value = item.Type;

  modalEl.querySelector(".modal-title").textContent = "تعديل حساب";
  modal.show();
}


const addAccountBtn = document.getElementById("addAccountBtn");

addAccountBtn.addEventListener("click", () => {
  const addModalEl = document.getElementById('addAccountModal');
  const addModal = new bootstrap.Modal(addModalEl);

  // إعادة تهيئة الفورم بالكامل
  addForm.reset();
  document.getElementById("AccountId").value = ""; // لا يوجد ID → إضافة جديد

  // تغيير عنوان المودال
  addModalEl.querySelector('.modal-title').textContent = "إضافة حساب جديد";

  addModal.show();
});
