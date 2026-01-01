document.addEventListener("DOMContentLoaded", () => {
  const dashboardUser = JSON.parse(localStorage.getItem("dashboardUser"));

  const addBranchForm = document.getElementById("addBranchForm");

  // حفظ/تعديل الفرع
  addBranchForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("saveBranchBtn");
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> جاري الحفظ...`;

    try {
      const id = document.getElementById("branchId").value.trim();
      const name = document.getElementById("branchName").value.trim();
      const address = document.getElementById("branchAddress").value.trim();

      if (!name || !address) throw new Error("جميع الحقول مطلوبة!");

      const formData = new FormData();
      if (id) formData.append("BranchID", id);
      formData.append("Name", name);
      formData.append("Address", address);

      const url = id
        ? "https://yourapi.com/UpdateBranch.php"
        : "https://yourapi.com/AddBranch.php";

      const res = await fetch(url, {
        method: "POST",
        headers: { token: dashboardUser.Token },
        body: formData
      });

      const response = await res.json();

      if (response.success) {
        Swal.fire("تم!", id ? "تم تعديل الفرع بنجاح" : "تم إضافة الفرع بنجاح", "success");
        addBranchForm.reset();
        bootstrap.Modal.getInstance(document.getElementById('addBranchModal')).hide();
        getBranches();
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

  // جلب الفروع
  let dataTable;
  function getBranches() {
    const tbody = document.querySelector("#BranchesTable tbody");
    tbody.innerHTML = `<tr><td colspan="4" class="text-center py-3">
      <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>
    </td></tr>`;

    fetch("https://yourapi.com/GetBranches.php", { method: "GET", headers: { token: dashboardUser.Token } })
      .then(res => res.json())
      .then(result => {
        const data = result.data || [];
        if (data.length === 0) {
          tbody.innerHTML = `<tr><td colspan="4" class="text-center py-3">لا توجد فروع</td></tr>`;
          return;
        }

        const tableData = data.map((item, index) => [
          index + 1,
          item.Name || "",
          item.Address || "",
          `<div class="d-flex justify-content-center gap-2">
            <button class="btn btn-sm btn-outline-primary" title="تعديل" onclick='editBranch(${JSON.stringify(item)})'>
              <i class="fa-solid fa-pen"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" title="حذف" onclick="deleteBranch('${item.BranchID}')">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>`
        ]);

        const columns = [
          { title: "#" },
          { title: "اسم الفرع" },
          { title: "العنوان" },
          { title: "الإجراءات", className: "text-center", orderable: false }
        ];

        if (!dataTable) {
          dataTable = $('#BranchesTable').DataTable({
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

  // حذف فرع
  window.deleteBranch = function(id) {
    Swal.fire({
      title: "تأكيد الحذف",
      text: "هل تريد حذف هذا الفرع؟",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "نعم، حذف",
      cancelButtonText: "إلغاء"
    }).then(result => {
      if (result.isConfirmed) {
        const formData = new FormData();
        formData.append("BranchID", id);
        fetch("https://yourapi.com/DeleteBranch.php", { method: "POST", body: formData, headers: { token: dashboardUser.Token } })
          .then(res => res.json())
          .then(response => {
            if (response.success) {
              Swal.fire("تم الحذف!", "تم حذف الفرع بنجاح", "success");
              getBranches();
            } else Swal.fire("خطأ!", response.message || "لم يتم الحذف", "error");
          })
          .catch(() => Swal.fire("خطأ!", "حدث خطأ في الاتصال بالسيرفر", "error"));
      }
    });
  }

  // تعديل فرع
  window.editBranch = function(item) {
    const addModalEl = document.getElementById('addBranchModal');
    const addModal = new bootstrap.Modal(addModalEl);
    document.getElementById("branchId").value = item.BranchID || "";
    document.getElementById("branchName").value = item.Name || "";
    document.getElementById("branchAddress").value = item.Address || "";
    addModalEl.querySelector('.modal-title').textContent = "تعديل الفرع";
    addModal.show();
  }

  // زر إضافة فرع جديد
  document.getElementById("addBranchBtn").addEventListener("click", () => {
    const addModalEl = document.getElementById('addBranchModal');
    const addModal = new bootstrap.Modal(addModalEl);
    addBranchForm.reset();
    document.getElementById("branchId").value = "";
    addModalEl.querySelector('.modal-title').textContent = "إضافة فرع جديد";
    addModal.show();
  });

  // جلب الفروع عند تحميل الصفحة
//   getBranches();
});
