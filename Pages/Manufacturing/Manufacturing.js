document.addEventListener("DOMContentLoaded", () => {
  // getManufacturing();
});

const dashboardUser = JSON.parse(localStorage.getItem("dashboardUser"));
const addForm = document.getElementById("addManufacturingForm");

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const submitBtn = document.getElementById("saveManufacturingBtn");
  const originalBtnText = submitBtn.innerHTML;

  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> جاري الحفظ...`;

  try {
    const id = document.getElementById("manufacturingId").value.trim();
    const productName = document.getElementById("productName").value.trim();
    const materialsCount = document.getElementById("materialsCount").value.trim();

    // Validation
    if (!productName || !materialsCount) {
      throw new Error("جميع الحقول مطلوبة!");
    }

    const formData = new FormData();
    if (id) formData.append("ManufacturingID", id);
    formData.append("ProductName", productName);
    formData.append("MaterialsCount", materialsCount);

    const url = id 
      ? "https://qcabs.net/qastaly/DashAPI/UpdateManufacturing.php" 
      : "https://qcabs.net/qastaly/DashAPI/AddManufacturing.php";

    const res = await fetch(url, {
      method: "POST",
      headers: { token: dashboardUser.Token },
      body: formData
    });

    const response = await res.json();

    if (response.success) {
      Swal.fire("تم!", id ? "تم تعديل العملية بنجاح" : "تم إضافة العملية بنجاح", "success");
      addForm.reset();
      bootstrap.Modal.getInstance(document.getElementById('addManufacturingModal')).hide();
      getManufacturing();
    } else {
      throw new Error(response.message || "حدث خطأ");
    }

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
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnText;
  }
});

let dataTable;

function showLoader() {
  const tbody = document.querySelector(`#ManufacturingTable tbody`);
  tbody.innerHTML = `<tr><td colspan="6" class="text-center py-3">
    <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>
  </td></tr>`;
}

function getManufacturing() {
  showLoader();

  fetch("https://qcabs.net/qastaly/DashAPI/getAllManufacturing.php", {
    method: "GET",
    headers: { token: dashboardUser.Token }
  })
  .then(res => res.json())
  .then(result => {
    const data = result.data || [];

    if (data.length === 0) {
      document.querySelector("#ManufacturingTable tbody").innerHTML = `<tr><td colspan="6" class="text-center py-3">لا توجد عمليات تصنيع</td></tr>`;
      return;
    }

    const tableData = data.map((item, index) => {
      let statusClass = "badge bg-secondary"; 
      let statusText = item.Status || "غير معروف";

      if (item.Status === "COMPLETED") {
        statusClass = "badge bg-success"; 
        statusText = "مكتمل";
      } else if (item.Status === "IN_PROGRESS") {
        statusClass = "badge bg-warning text-dark"; 
        statusText = "قيد التصنيع";
      } else if (item.Status === "STOPPED") {
        statusClass = "badge bg-danger"; 
        statusText = "متوقف";
      }

      return [
        index + 1,
        item.ProductName || "",
        item.MaterialsCount || "",
        item.DateCreated || "",
        `<span class="${statusClass}">${statusText}</span>`,
        `<div class="d-flex justify-content-center gap-2">
           <button class="btn btn-sm btn-outline-primary" title="تعديل"
             onclick='editManufacturing(${JSON.stringify(item)})'>
             <i class="fa-solid fa-pen"></i>
           </button>
           <button class="btn btn-sm btn-outline-danger" title="حذف"
             onclick="deleteManufacturing('${item.ManufacturingID}')">
             <i class="fa-solid fa-trash"></i>
           </button>
         </div>`
      ];
    });

    const columns = [
      { title: "#" },
      { title: "اسم المنتج" },
      { title: "عدد المواد" },
      { title: "تاريخ الإنشاء" },
      { title: "الحالة" },
      { title: "الإجراءات", className: "text-center", orderable: false }
    ];

    if (!dataTable) {
      dataTable = $('#ManufacturingTable').DataTable({
        data: tableData,
        columns: columns,
        dom: 'Bfrtip',
        responsive: true,
        pageLength: 4,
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
  .catch(err => {
    console.error(err);
    Swal.fire("خطأ!", "حدث خطأ في الاتصال بالسيرفر", "error");
  });
}

// حذف تصنيع
function deleteManufacturing(id) {
  Swal.fire({
    title: "تأكيد الحذف",
    text: "هل تريد حذف هذه العملية؟",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "نعم، حذف",
    cancelButtonText: "إلغاء"
  }).then(result => {
    if (result.isConfirmed) {
      const formData = new FormData();
      formData.append("ManufacturingID", id);

      fetch("https://qcabs.net/qastaly/DashAPI/DeleteManufacturing.php", {
        method: "POST",
        body: formData,
        headers:{ token: dashboardUser.Token }
      })
      .then(res => res.json())
      .then(response => {
        if (response.success) {
          Swal.fire("تم الحذف!", "تم حذف العملية بنجاح", "success");
          getManufacturing();
        } else {
          Swal.fire("خطأ!", response.message || "لم يتم الحذف", "error");
        }
      })
      .catch(() => Swal.fire("خطأ!", "حدث خطأ في الاتصال بالسيرفر", "error"));
    }
  });
}

// تعديل تصنيع
function editManufacturing(item) {
  const addModalEl = document.getElementById('addManufacturingModal');
  const addModal = new bootstrap.Modal(addModalEl);

  document.getElementById("manufacturingId").value = item.ManufacturingID || "";
  document.getElementById("productName").value = item.ProductName || "";
  document.getElementById("materialsCount").value = item.MaterialsCount || "";

  addModalEl.querySelector('.modal-title').textContent = "تعديل عملية تصنيع";
  addModal.show();
}

// زر فتح مودال إضافة تصنيع
document.getElementById("addManufacturingBtn").addEventListener("click", () => {
  const addModalEl = document.getElementById('addManufacturingModal');
  const addModal = new bootstrap.Modal(addModalEl);

  addForm.reset();
  document.getElementById("manufacturingId").value = "";
  addModalEl.querySelector('.modal-title').textContent = "إضافة عملية تصنيع";
  addModal.show();
});
