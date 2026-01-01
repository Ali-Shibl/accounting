document.addEventListener("DOMContentLoaded", () => {


// getpurchases()

});

const dashboardUser = JSON.parse(localStorage.getItem("dashboardUser"));

const addItemBtn = document.getElementById("addItemBtn");
const resultCategories = document.querySelector(".resultCategories");

// إضافة صنف جديد
addItemBtn.addEventListener("click", async () => {
  const nameInput  = document.getElementById("itemName");
  const qtyInput   = document.getElementById("itemQty");
  const priceInput = document.getElementById("itemPrice");

  const name  = nameInput.value.trim();
  const qty   = qtyInput.value;
  const price = priceInput.value;

  if (!name || !qty || !price) {
    return Swal.fire("تنبيه", "أدخل بيانات الصنف كاملة", "warning");
  }

  try {
    // تعطيل الزر أثناء الإرسال
    addItemBtn.disabled = true;
    addItemBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> إضافة...';

    const formData = new FormData();
    formData.append("name", name);
    formData.append("qty", qty);
    formData.append("price", price);

    const res = await fetch("https://qcabs.net/qastaly/DashAPI/AddItem.php", {
      method: "POST",
      headers: { token: dashboardUser.Token },
      body: formData
    });

    const data = await res.json();
    if (!data.success) throw new Error(data.message || "فشل إضافة الصنف");

    await getItems();

    Swal.fire("تم", "تم إضافة الصنف بنجاح", "success");

    // تفريغ الحقول
    nameInput.value = "";
    qtyInput.value = "";
    priceInput.value = "";

  } catch (err) {
    Swal.fire("خطأ", err.message, "error");
  } finally {
    // إعادة تمكين الزر بعد انتهاء العملية
    addItemBtn.disabled = false;
    addItemBtn.innerHTML = "إضافة صنف";
  }
});


// تحميل الأصناف
async function getItems() {
  resultCategories.innerHTML = "";

  try {
    const res = await fetch("https://qcabs.net/qastaly/DashAPI/GetItems.php", {
      method: "GET",
      headers: { token: dashboardUser.Token }
    });

    const data = await res.json();
    if (!data.success) return;

    const fragment = document.createDocumentFragment();

    data.data.forEach(item => {
      const itemDiv = document.createElement("div");
      itemDiv.className = "d-flex justify-content-between align-items-center border rounded p-2 mb-2 item-row";

      itemDiv.dataset.itemId = item.id;
      itemDiv.dataset.qty = item.qty;
      itemDiv.dataset.price = item.price;

      itemDiv.innerHTML = `
        <div>
          <strong>${item.name}</strong><br>
          <small>كمية: ${item.qty} | سعر: ${item.price}</small>
        </div>
        <button class="btn btn-sm btn-danger remove-item">
          <i class="fas fa-trash"></i>
        </button>
      `;

      // ربط حدث الحذف مباشرة
      itemDiv.querySelector(".remove-item").addEventListener("click", () => removeItems(item.id));

      fragment.appendChild(itemDiv);
    });

    resultCategories.appendChild(fragment);

  } catch (err) {
    Swal.fire("خطأ", "فشل تحميل الأصناف", "error");
  }
}

// حذف صنف
async function removeItems(id) {
  const confirm = await Swal.fire({
    title: "تأكيد الحذف",
    text: "هل أنت متأكد من حذف الصنف؟",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "نعم",
    cancelButtonText: "إلغاء"
  });

  if (!confirm.isConfirmed) return;

  try {
    const formData = new FormData();
    formData.append("itemId", id);

    const res = await fetch("https://qcabs.net/qastaly/DashAPI/DeleteItem.php", {
      method: "POST",
      headers: { token: dashboardUser.Token },
      body: formData
    });

    const data = await res.json();
    if (!data.success) throw new Error(data.message || "فشل حذف الصنف");

    Swal.fire("تم", "تم حذف الصنف بنجاح", "success");

    // إزالة العنصر من DOM مباشرة
    const itemDiv = document.querySelector(`.item-row[data-item-id='${id}']`);
    if (itemDiv) itemDiv.remove();

  } catch (err) {
    Swal.fire("خطأ", err.message, "error");
  }
}

// إضافة مشتريات
const addForm = document.getElementById("addPurchaseForm");

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
const submitBtn = document.getElementById('submitPurchase') 


  const supplier = document.getElementById("supplierName").value.trim();
  const date = document.getElementById("purchaseDate").value;
  const status = document.getElementById("purchaseStatus").value;

  if (!supplier || !date || !status) {
    return Swal.fire("تنبيه", "أدخل بيانات المشتريات", "warning");
  }

  const items = Array.from(document.querySelectorAll(".item-row")).map(item => ({
    itemId: item.dataset.itemId,
    quantity: item.dataset.qty,
    price: item.dataset.price
  }));

  if (items.length === 0) {
    return Swal.fire("تنبيه", "أضف صنف واحد على الأقل", "warning");
  }

  const payload = { supplier, date, status, items };
  
    const formData = new FormData();
    formData.append("supplier", supplier);
    formData.append("date", date);
    formData.append("status", status);
    formData.append("items", items);

  try {
    // تعطيل زر الحفظ أثناء العملية + إضافة spinner
    submitBtn.disabled = true;
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الحفظ...';

    const res = await fetch("https://qcabs.net/qastaly/DashAPI/AddPurchases.php", {
      method: "POST",
      headers: { token: dashboardUser.Token },
      body: formData
    });

    const result = await res.json();

    if (result.success) {
      Swal.fire("تم", "تم حفظ المشتريات بنجاح", "success");
      addForm.reset();
      resultCategories.innerHTML = "";
      bootstrap.Modal.getInstance(document.getElementById("addPurchaseModal")).hide();
      getpurchases(); // تحديث قائمة المشتريات
    } else {
      throw new Error(result.message || "فشل الحفظ");
    }

  } catch (err) {
    Swal.fire("خطأ", err.message, "error");
  } finally {
    // إعادة تمكين الزر واستعادة نصه الأصلي
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
});







// ==================== عرض Loader ====================
function showLoader() {
  const tbody = document.querySelector(`#purchasesTable tbody`);
  tbody.innerHTML = `<tr><td colspan="7" class="text-center py-3">
    <div class="spinner-border text-primary" role="status">
      <span class="visually-hidden">Loading...</span>
    </div>
  </td></tr>`;
}


// ==================== جلب جميع  ====================
let dataTable;


async function getpurchases() {
  showLoader();

  try {
    const res = await fetch("https://qcabs.net/qastaly/DashAPI/getAllToppurchases.php", {
      method: "GET",
      headers: { token: dashboardUser.Token }
    });

    const result = await res.json();
    const data = result.data || [];

    const tbody = document.querySelector("#purchasesTable tbody");

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center py-3">لا توجد مشتريات</td></tr>`;
      return;
    }

    const tableData = data.map((item, index) => {
      let statusClass = "badge bg-secondary";
      let statusText = "غير معروف";

      switch (item.purchasesstatus) {
        case "ACTIVE":
          statusClass = "badge bg-success";
          statusText = "نشط";
          break;
        case "INACTIVE":
          statusClass = "badge bg-warning text-dark";
          statusText = "غير نشط";
          break;
        case "DELETED":
          statusClass = "badge bg-danger";
          statusText = "محذوف";
          break;
      }

      return [
        index + 1,
        item.ToppurchasesCode || "",
        item.ToppurchasesArab || "",
        item.ToppurchasesDescription || "",
        item.ToppurchasesUnit || "",
        item.ToppurchasesPrice || "",
        item.ToppurchasesQuantity || "",
        `<span class="${statusClass}">${statusText}</span>`,
        `<div class="d-flex justify-content-center gap-2">
           <button class="btn btn-sm btn-outline-primary" title="تعديل الصنف"
             onclick='editpurchases(${JSON.stringify(item)})'>
             <i class="fa-solid fa-pen"></i>
           </button>
           <button class="btn btn-sm btn-outline-danger" title="حذف الصنف"
             onclick="deletepurchases('${item.purchasesID}')">
             <i class="fa-solid fa-trash"></i>
           </button>
           <button class="btn btn-sm btn-outline-secondary" title="حركات الصنف"
             onclick="showItemTransactions('${item.purchasesID}', '${encodeURIComponent(item.ToppurchasesArab)}')">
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
      dataTable = $('#purchasesTable').DataTable({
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

  } catch (err) {
    console.error(err);
    Swal.fire("خطأ!", "حدث خطأ في الاتصال بالسيرفر", "error");
  }
}











