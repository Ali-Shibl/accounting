document.addEventListener("DOMContentLoaded", () => {
//   getAssets();
});

const dashboardUser = JSON.parse(localStorage.getItem("dashboardUser"));
const assetForm = document.getElementById("addAssetForm");

// =================== إضافة / تعديل أصل ===================
assetForm.addEventListener("submit", async (e) => {
  e.preventDefault();


    const submitBtn = document.getElementById("saveAssetBtn");
  const originalBtnText = submitBtn.innerHTML;

  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status"></span> جاري الحفظ...`;

  try {
    const id = document.getElementById("AssetId").value.trim();
    const name = document.getElementById("assetName").value.trim();
    const status = document.getElementById("assetStatus").value;

    // Validation
    if (!name || !status) throw new Error("جميع الحقول مطلوبة!");

    const formData = new FormData();
    if (id) formData.append("AssetID", id);
    formData.append("AssetName", name);
    formData.append("AssetStatus", status);

    const url = id 
      ? "https://yourapi.com/UpdateAsset.php" 
      : "https://yourapi.com/AddAsset.php";

    const res = await fetch(url, {
      method: "POST",
      headers: { token: dashboardUser.Token },
      body: formData
    });

    const response = await res.json();

    if (response.success) {
      Swal.fire("تم!", id ? "تم تعديل الأصل بنجاح" : "تم إضافة الأصل بنجاح", "success");
      assetForm.reset();
      document.getElementById('AssetId').value = "";
      bootstrap.Modal.getInstance(document.getElementById('addAssetModal')).hide();
      getAssets();
    } else throw new Error(response.message || "حدث خطأ");
  } catch (err) {
    Swal.fire({ toast: true, icon: "warning", title: err.message, position: "top-end", showConfirmButton: false, timer: 3000, timerProgressBar: true });
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnText;
  }
});

// =================== جلب الأصول ===================
let assetsTable;
function showLoader() {
  const tbody = document.querySelector("#AssetsTable tbody");
  tbody.innerHTML = `<tr><td colspan="4" class="text-center py-3">
    <div class="spinner-border text-primary" role="status"></div>
  </td></tr>`;
}

function getAssets() {
  showLoader();
  fetch("https://yourapi.com/getAllAssets.php", {
    method: "GET",
    headers: { token: dashboardUser.Token }
  })
  .then(res => res.json())
  .then(result => {
    const data = result.data || [];
    if (data.length === 0) {
      document.querySelector("#AssetsTable tbody").innerHTML = `<tr><td colspan="4" class="text-center py-3">لا توجد أصول ثابتة</td></tr>`;
      return;
    }

    const tableData = data.map((item, index) => {
      let statusClass = "badge bg-secondary";
      if (item.Status === "نشط") statusClass = "badge bg-success";
      else if (item.Status === "قيد الصيانة") statusClass = "badge bg-warning text-dark";
      else if (item.Status === "تالف") statusClass = "badge bg-danger";

      return [
  index + 1,
  item.AssetName || "",
  `<span class="${statusClass}">${item.Status}</span>`,
  `<div class="d-flex justify-content-center gap-2">
    <button class="btn btn-sm btn-outline-primary" title="تعديل" onclick='editAsset(${JSON.stringify(item)})'>
      <i class="fa-solid fa-pen"></i>
    </button>
    <button class="btn btn-sm btn-outline-danger" title="حذف" onclick="deleteAsset('${item.AssetID}')">
      <i class="fa-solid fa-trash"></i>
    </button>
    <button class="btn btn-sm btn-outline-warning" title="إتلاف" onclick="markAssetDamaged('${item.AssetID}')">
      <i class="fa-solid fa-ban"></i>
    </button>
   </div>`
  ];

    });

    const columns = [
      { title: "#" },
      { title: "اسم الأصل" },
      { title: "الحالة" },
      { title: "الإجراءات", className: "text-center", orderable: false }
    ];

    if (!assetsTable) {
      assetsTable = $('#AssetsTable').DataTable({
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
      assetsTable.clear().rows.add(tableData).draw();
    }
  })
  .catch(err => Swal.fire("خطأ!", "حدث خطأ في الاتصال بالسيرفر", "error"));
}

// =================== حذف أصل ===================
function deleteAsset(id) {
  Swal.fire({
    title: "تأكيد الحذف",
    text: "هل تريد حذف هذا الأصل؟",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "نعم، حذف",
    cancelButtonText: "إلغاء"
  }).then(result => {
    if (result.isConfirmed) {
      const formData = new FormData();
      formData.append("AssetID", id);

      fetch("https://yourapi.com/DeleteAsset.php", {
        method: "POST",
        body: formData,
        headers:{ token: dashboardUser.Token }
      })
      .then(res => res.json())
      .then(response => {
        if (response.success) {
          Swal.fire("تم الحذف!", "تم حذف الأصل بنجاح", "success");
          getAssets();
        } else {
          Swal.fire("خطأ!", response.message || "لم يتم الحذف", "error");
        }
      })
      .catch(() => Swal.fire("خطأ!", "حدث خطأ في الاتصال بالسيرفر", "error"));
    }
  });
}

// =================== فتح مودال إضافة أصل ===================
document.getElementById("addAssetBtn").addEventListener("click", () => {
  const addModalEl = document.getElementById('addAssetModal');
  const addModal = new bootstrap.Modal(addModalEl);

  assetForm.reset();
  document.getElementById("AssetId").value = "";
  addModalEl.querySelector('.modal-title').textContent = "إضافة أصل ثابت";
  addModal.show();
});

// =================== تعديل أصل ===================
function editAsset(item) {
  const addModalEl = document.getElementById('addAssetModal');
  const addModal = new bootstrap.Modal(addModalEl);

  document.getElementById("AssetId").value = item.AssetID || "";
  document.getElementById("assetName").value = item.AssetName || "";
  document.getElementById("assetStatus").value = item.Status || "";

  addModalEl.querySelector('.modal-title').textContent = "تعديل الأصل";
  addModal.show();
}

// =================== اتلاف أصل ===================
function markAssetDamaged(id) {
  Swal.fire({
    title: "تأكيد الإتلاف",
    text: "هل تريد وضع هذا الأصل في حالة 'تالف'؟",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "نعم، اتلاف",
    cancelButtonText: "إلغاء"
  }).then(result => {
    if (result.isConfirmed) {
      const formData = new FormData();
      formData.append("AssetID", id);
      formData.append("AssetStatus", "تالف"); // الحالة الجديدة

      fetch("https://yourapi.com/UpdateAssetStatus.php", {
        method: "POST",
        body: formData,
        headers: { token: dashboardUser.Token }
      })
      .then(res => res.json())
      .then(response => {
        if (response.success) {
          Swal.fire("تم!", "تم تغيير حالة الأصل إلى 'تالف'", "success");
          getAssets();
        } else {
          Swal.fire("خطأ!", response.message || "لم يتم التغيير", "error");
        }
      })
      .catch(() => Swal.fire("خطأ!", "حدث خطأ في الاتصال بالسيرفر", "error"));
    }
  });
}
