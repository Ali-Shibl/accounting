document.addEventListener("DOMContentLoaded", () => {


// getCategories()

});

const dashboardUser = JSON.parse(localStorage.getItem("dashboardUser"));




const addForm = document.getElementById("addCategoryForm");

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const submitBtn = document.getElementById("savecategoriesBtn");
  const originalBtnText = submitBtn.innerHTML;

  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> جاري الحفظ...`;

  try {
    const id = document.getElementById("categoryId").value.trim();
    const code = document.getElementById("itemCode").value.trim();
    const name = document.getElementById("itemName").value.trim();
    const description = document.getElementById("itemDescription").value.trim();
    const unit = document.getElementById("itemUnit").value.trim();
    const price = document.getElementById("itemPrice").value.trim();
    const quantity = document.getElementById("itemQuantity").value.trim();
    const status = document.getElementById("itemStatus").value;

    // Validation
    if (!code || !name || !description || !unit || !price || !quantity || !status) {
      throw new Error("جميع الحقول مطلوبة!");
    }

    // تجهيز FormData
    const formData = new FormData();
    if (id) formData.append("CategoryID", id);
    formData.append("Code", code);
    formData.append("Name", name);
    formData.append("Description", description);
    formData.append("Unit", unit);
    formData.append("Price", price);
    formData.append("Quantity", quantity);
    formData.append("Status", status);

    const url = id 
      ? "https://qcabs.net/qastaly/DashAPI/UpdateCategory.php" 
      : "https://qcabs.net/qastaly/DashAPI/AddCategory.php";

    const res = await fetch(url, {
      method: "POST",
      headers: { token: dashboardUser.Token },
      body: formData
    });

    const response = await res.json();

    if (response.success) {
      Swal.fire("تم!", id ? "تم تعديل الصنف بنجاح" : "تم إضافة الصنف بنجاح", "success");
      addForm.reset();
      bootstrap.Modal.getInstance(document.getElementById('addModal')).hide();
      getCategories();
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






// ==================== جلب جميع الأصناف ====================
let dataTable;

// إظهار Loader أثناء تحميل البيانات
function showLoader() {
  const tbody = document.querySelector(`#CategoriesTable tbody`);
  tbody.innerHTML = `<tr><td colspan="9" class="text-center py-3">
    <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>
  </td></tr>`;
}

// جلب جميع الأصناف
function getCategories() {
  showLoader();

  fetch("https://qcabs.net/qastaly/DashAPI/getAllTopCategories.php", {
    method: "GET",
    headers: { token: dashboardUser.Token }
  })
  .then(res => res.json())
  .then(result => {
    const data = result.data || [];

    if (data.length === 0) {
      document.querySelector("#CategoriesTable tbody").innerHTML = `<tr><td colspan="9" class="text-center py-3">لا توجد أصناف</td></tr>`;
      return;
    }

    const tableData = data.map((item, index) => {
      let statusClass = "badge bg-secondary"; 
      let statusText = "غير معروف"; 

      if (item.Categorystatus === "ACTIVE") {
        statusClass = "badge bg-success"; 
        statusText = "نشط";
      } else if (item.Categorystatus === "INACTIVE") {
        statusClass = "badge bg-warning text-dark"; 
        statusText = "غير نشط";
      } else if (item.Categorystatus === "DELETED") {
        statusClass = "badge bg-danger"; 
        statusText = "محذوف";
      }

      return [
        index + 1,
        item.TopCategoryCode || "",
        item.TopCategoryArab || "",
        item.TopCategoryDescription || "",
        item.TopCategoryUnit || "",
        item.TopCategoryPrice || "",
        item.TopCategoryQuantity || "",
        `<span class="${statusClass}">${statusText}</span>`,
        `<div class="d-flex justify-content-center gap-2">
           <button class="btn btn-sm btn-outline-primary" title="تعديل الصنف"
             onclick='editCategory(${JSON.stringify(item)})'>
             <i class="fa-solid fa-pen"></i>
           </button>
           <button class="btn btn-sm btn-outline-danger" title="حذف الصنف"
             onclick="deleteCategory('${item.CategoryID}')">
             <i class="fa-solid fa-trash"></i>
           </button>
           <button class="btn btn-sm btn-outline-secondary" title="حركات الصنف"
             onclick="showItemTransactions('${item.CategoryID}', '${encodeURIComponent(item.TopCategoryArab)}')">
             <i class="fa-solid fa-exchange-alt"></i>
           </button>
         </div>`
      ];
    });

    const columns = [
      { title: "#" },
      { title: "الكود" },
      { title: "الاسم" },
      { title: "الوصف" },
      { title: "الوحدة" },
      { title: "السعر" },
      { title: "الكمية" },
      { title: "الحالة" },
      { title: "الإجراءات", className: "text-center", orderable: false }
    ];

    if (!dataTable) {
      dataTable = $('#CategoriesTable').DataTable({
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

// عرض modal الحركات
function showItemTransactions(categoryId, categoryName) {
  const modalEl = document.getElementById("itemTransactionsModal");
  const modal = new bootstrap.Modal(modalEl);
  modalEl.querySelector(".modal-title").textContent = `حركات الصنف: ${decodeURIComponent(categoryName)}`;

  // مثال: إفراغ tbody قبل ملئه
  const tbody = document.getElementById("itemTransactionsBody");
  tbody.innerHTML = `<tr><td colspan="6" class="text-center py-3">جارٍ التحميل...</td></tr>`;

  // هنا ممكن تعمل fetch للحركات من API لو متاح
  fetch(`https://qcabs.net/qastaly/DashAPI/getCategoryTransactions.php?CategoryID=${categoryId}`, {
    headers: { token: dashboardUser.Token }
  })
  .then(res => res.json())
  .then(result => {
    const transactions = result.data || [];
    if (transactions.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-3">لا توجد حركات</td></tr>`;
      return;
    }

    tbody.innerHTML = transactions.map((tx, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${tx.Type || ""}</td>
        <td>${tx.Quantity || ""}</td>
        <td>${tx.Date || ""}</td>
        <td>${tx.Reference || ""}</td>
        <td>${tx.Notes || ""}</td>
      </tr>
    `).join("");
  })
  .catch(() => {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-3 text-danger">حدث خطأ في جلب الحركات</td></tr>`;
  });

  modal.show();
}


// ==================== حذف الصنف ====================
function deleteCategory(id) {
  Swal.fire({
    title: "تأكيد الحذف",
    text: "هل تريد حذف هذا الصنف؟",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "نعم، حذف",
    cancelButtonText: "إلغاء"
  }).then(result => {
    if (result.isConfirmed) {
      const formData = new FormData();
      formData.append("CategoryID", id);

      fetch("https://qcabs.net/qastaly/DashAPI/DeleteCategory.php", {
        method: "POST",
        body: formData,
        headers:{ token: dashboardUser.Token }
      })
      .then(res => res.json())
      .then(response => {
        if (response.success) {
          Swal.fire("تم الحذف!", "تم حذف الصنف بنجاح", "success");
          getCategories();
        } else {
          Swal.fire("خطأ!", response.message || "لم يتم الحذف", "error");
        }
      })
      .catch(() => Swal.fire("خطأ!", "حدث خطأ في الاتصال بالسيرفر", "error"));
    }
  });
}

 // ==================== تعديل الصنف ====================
function editCategory(item) {
  const addModalEl = document.getElementById('addModal');
  const addModal = new bootstrap.Modal(addModalEl);

  document.getElementById("categoryId").value = item.CategoryID || "";
  document.getElementById("itemCode").value = item.CategoryCode || "";
  document.getElementById("itemName").value = item.CategoryArab || "";
  document.getElementById("itemDescription").value = item.CategoryDescription || "";
  document.getElementById("itemUnit").value = item.CategoryUnit || "";
  document.getElementById("itemPrice").value = item.CategoryPrice || "";
  document.getElementById("itemQuantity").value = item.CategoryQuantity || "";
  document.getElementById("itemStatus").value = item.Categorystatus || "";

  addModalEl.querySelector('.modal-title').textContent = "تعديل الصنف";
  addModal.show();
}





const addCategoryBtn = document.getElementById("addCategoryBtn");

addCategoryBtn.addEventListener("click", () => {
  const addModalEl = document.getElementById('addModal');
  const addModal = new bootstrap.Modal(addModalEl);

  // إعادة تهيئة الفورم بالكامل
  addForm.reset();
  document.getElementById("categoryId").value = ""; 


  // تغيير عنوان المودال
  addModalEl.querySelector('.modal-title').textContent = "إضافة صنف جديد";

  addModal.show();
});
