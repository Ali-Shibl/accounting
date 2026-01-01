document.addEventListener("DOMContentLoaded", () => {

    const dashboardUser = JSON.parse(localStorage.getItem("dashboardUser"));
    

const addStoreForm = document.getElementById("addStoreForm");

addStoreForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // الحقول
  const storeNameArInput = document.getElementById("storeNameAr");
  const storeNameEnInput = document.getElementById("storeNameEn");
  const storeNumberInput = document.getElementById("storeNumber");
  const storeBranchInput = document.getElementById("storeBranch");
  const storeNotesInput = document.getElementById("storeNotes");

  const saveBtn = document.getElementById("saveStoreBtn");
  const addStoreModal = document.getElementById("addStoreModal");

  // القيم
  const name_ar = storeNameArInput.value.trim();
  const name_en = storeNameEnInput.value.trim();
  const store_number = storeNumberInput.value.trim();
  const branch = storeBranchInput.value.trim();
  const notes = storeNotesInput.value.trim();

  // التحقق من الحقول الأساسية
  if (!name_ar || !store_number || !branch) {
    Swal.fire({
      icon: "warning",
      text: "يرجى إدخال اسم المخزن العربي، رقم المخزن، والفرع"
    });
    return;
  }

  // Loading
  saveBtn.disabled = true;
  const originalText = saveBtn.innerHTML;
  saveBtn.innerHTML = `
    <span class="spinner-border spinner-border-sm me-2" role="status"></span>
    جاري الحفظ...
  `;

  try {
    // FormData
    const formData = new FormData();
    formData.append("name_ar", name_ar);
    formData.append("name_en", name_en);
    formData.append("store_number", store_number);
    formData.append("branch", branch);
    formData.append("notes", notes);

    // إرسال الطلب
    const response = await fetch("/api/addStore", {
      method: "POST",
      body: formData
    });

    if (!response.ok) throw new Error("فشل الطلب");

    const data = await response.json();
    console.log("المخزن المضاف:", data);

    // إغلاق المودال
    const modalInstance = bootstrap.Modal.getInstance(addStoreModal);
    modalInstance.hide();

    // مسح الحقول
    storeNameArInput.value = "";
    storeNameEnInput.value = "";
    storeNumberInput.value = "";
    storeBranchInput.value = "";
    storeNotesInput.value = "";

    // رسالة نجاح
    Swal.fire({
      icon: "success",
      text: "تمت إضافة المخزن بنجاح!"
    });

  } catch (err) {
    console.error(err);
    Swal.fire({
      icon: "error",
      text: "حدث خطأ أثناء إضافة المخزن."
    });
  } finally {
    saveBtn.disabled = false;
    saveBtn.innerHTML = originalText;
  }
});



const addItemForm = document.getElementById("addItemForm");

addItemForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // ===== الحقول =====
  const itemNameInput      = document.getElementById("itemName");
  const itemCodeInput      = document.getElementById("itemCode");
  const barcodeInput       = document.getElementById("barcode");
  const categoryInput      = document.getElementById("itemCategory");
  const mainUnitInput      = document.getElementById("mainUnit");
  const itemTypeInput      = document.getElementById("itemType");
  const purchasePriceInput= document.getElementById("purchasePrice");
  const salePriceInput    = document.getElementById("salePrice");

  const saveBtn = document.getElementById("saveItemBtn");
  const addItemModal = document.getElementById("addItemModal");

  // ===== القيم =====
  const item_name   = itemNameInput.value.trim();
  const item_code   = itemCodeInput.value.trim();
  const barcode     = barcodeInput.value.trim();
  const category    = categoryInput.value;
  const main_unit   = mainUnitInput.value;
  const item_type   = itemTypeInput.value;
  const buy_price   = purchasePriceInput.value;
  const sell_price  = salePriceInput.value;

  // ===== Validation =====
  if (!item_name || !category || !main_unit || !item_type) {
    Swal.fire({
      icon: "warning",
      text: "يرجى إدخال اسم الصنف، الفئة، الوحدة الرئيسية، ونوع الصنف"
    });
    return;
  }

  if (!buy_price || !sell_price || sell_price <= buy_price) {
    Swal.fire({
      icon: "warning",
      text: "سعر البيع يجب أن يكون أكبر من سعر الشراء"
    });
    return;
  }

  // ===== Loading =====
  saveBtn.disabled = true;
  const originalText = saveBtn.innerHTML;
  saveBtn.innerHTML = `
    <span class="spinner-border spinner-border-sm me-2"></span>
    جاري الحفظ...
  `;

  try {
    // ===== FormData =====
    const formData = new FormData();
    formData.append("item_name", item_name);
    formData.append("item_code", item_code);
    formData.append("barcode", barcode);
    formData.append("category", category);
    formData.append("main_unit", main_unit);
    formData.append("item_type", item_type);
    formData.append("purchase_price", buy_price);
    formData.append("sale_price", sell_price);

    // ===== API =====
    const response = await fetch("/api/items/store", {
      method: "POST",
      body: formData
    });

    if (!response.ok) throw new Error("Request failed");

    const data = await response.json();
    console.log("Item Added:", data);

    // ===== إغلاق المودال =====
    bootstrap.Modal.getInstance(addItemModal).hide();

    // ===== Reset =====
    addItemForm.reset();

    // ===== Success =====
    Swal.fire({
      icon: "success",
      text: "تمت إضافة الصنف بنجاح"
    });

  } catch (error) {
    console.error(error);
    Swal.fire({
      icon: "error",
      text: "حدث خطأ أثناء حفظ الصنف"
    });
  } finally {
    saveBtn.disabled = false;
    saveBtn.innerHTML = originalText;
  }
});



// const addCategory = document.getElementById("addCategory");

// addCategory.addEventListener("click", () => {
//   bootstrap.Modal.getInstance(document.getElementById('categoriesTableModal')).hide();  
//   const addModalEl = document.getElementById('addCategoryModal');
//   const addModal = new bootstrap.Modal(addModalEl);

//   // إعادة تهيئة الفورم بالكامل
//   document.getElementById("categoryId").value = ""; 



//   // تغيير عنوان المودال
//   addModalEl.querySelector('.modal-title').textContent = "إضافة صنف جديد";

//   addModal.show();
// });















  function initModalSearch(modalId, itemSelector, selectedContainerId, hasQuantity=false) {
    const modal = document.getElementById(modalId);
    const searchInput = modal.querySelector(".modal-search");
    const selectedContainer = modal.querySelector(`#${selectedContainerId}`);
    const items = modal.querySelectorAll(itemSelector);

    const selectedSet = new Set();

    function updateSelectedUI() {
      selectedContainer.innerHTML = "";
      selectedSet.forEach(val => {
        const badge = document.createElement("span");
        badge.className = "badge bg-primary";
        badge.textContent = val;
        selectedContainer.appendChild(badge);
      });
    }

    items.forEach(item => {
      const checkbox = item.querySelector(".material-check, .form-check-input");
      const quantityBox = hasQuantity ? item.querySelector(".quantity-box") : null;
      const quantityInput = quantityBox ? quantityBox.querySelector("input") : null;

      checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
          selectedSet.add(checkbox.value);
          if (hasQuantity) {
            quantityBox.classList.remove("d-none");
            quantityInput.value = 1;
            quantityInput.focus();
          }
        } else {
          selectedSet.delete(checkbox.value);
          if (hasQuantity) {
            quantityBox.classList.add("d-none");
            quantityInput.value = "";
          }
        }
        updateSelectedUI();
      });
    });

    searchInput.addEventListener("input", () => {
      const query = searchInput.value.toLowerCase();
      items.forEach(item => {
        const label = item.querySelector("label").textContent.toLowerCase();
        item.style.display = label.includes(query) ? "flex" : "none";
      });
    });

    return { modal, items, selectedSet, updateSelectedUI };
  }


  // زر الإضافة/التأكيد لكل مودال
  function setupActionButton(modalId, buttonSelector, itemsObj, hasQuantity=false) {
    const btn = document.querySelector(`#${modalId} ${buttonSelector}`);
    btn.addEventListener("click", () => {
      const selectedArray = [];
      let valid = true;

      itemsObj.items.forEach(item => {
        const checkbox = item.querySelector(".material-check, .form-check-input");
        if (checkbox.checked) {
          if (hasQuantity) {
            const quantityInput = item.querySelector(".quantity-box input");
            const quantity = parseInt(quantityInput.value);
            if (!quantity || quantity <= 0) {
              alert(`يرجى إدخال كمية صالحة للمادة: ${checkbox.value}`);
              valid = false;
              return;
            }
            selectedArray.push({ name: checkbox.value, quantity });
          } else {
            selectedArray.push(checkbox.value);
          }
        }
      });

      if (!valid) return;

      if (selectedArray.length === 0) {
        alert("يرجى اختيار عنصر واحد على الأقل!");
        return;
      }

      console.log(`${modalId} - العناصر المختارة:`, selectedArray);

      // غلق المودال
      const modalInstance = bootstrap.Modal.getInstance(document.getElementById(modalId));
      modalInstance.hide();
    });
  }

// تهيئة كل مودال
const categories = initModalSearch(
  "addCategoryModal",
  ".category-item",
  "selectedCategories",
  true
);

const receive = initModalSearch(
  "receiveItemsModal",
  ".material-item",
  "selectedMaterialsReceive",
  true
);

const issue = initModalSearch(
  "issueItemsModal",
  ".material-item",
  "selectedMaterialsIssue",
  true
);

const transfer = initModalSearch(
  "transferModal",
  ".material-item",
  "selectedMaterialsTransfer",
  true
);

// أزرار التأكيد
setupActionButton("addCategoryModal", ".btn-success", categories, true);
setupActionButton("receiveItemsModal", ".btn-success", receive, true);
setupActionButton("issueItemsModal", "#submitIssue", issue, true);
setupActionButton("transferModal", "#submitTransfer", transfer, true);








});
