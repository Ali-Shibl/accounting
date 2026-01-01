document.addEventListener("DOMContentLoaded", () => {
//   getUsers();
});

const dashboardUser = JSON.parse(localStorage.getItem("dashboardUser"));
const addForm = document.getElementById("addUserForm");

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const submitBtn = document.getElementById("saveUserBtn");
  const originalBtnText = submitBtn.innerHTML;

  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> جاري الحفظ...`;

  try {
    const id = document.getElementById("userId").value.trim();
    const name = document.getElementById("userName").value.trim();
    const phone = document.getElementById("userPhone").value.trim();
    const email = document.getElementById("userEmail").value.trim();
    const password = document.getElementById("userPassword").value.trim();
    const permissions = Array.from(document.querySelectorAll("#userPermissionsCheckboxes input[type=checkbox]:checked")).map(cb => cb.value);

    if (!name || !phone || !email || !password || permissions.length === 0) {
      throw new Error("جميع الحقول مطلوبة!");
    }

    const formData = new FormData();
    if(id) formData.append("UserID", id);
    formData.append("Name", name);
    formData.append("Phone", phone);
    formData.append("Email", email);
    formData.append("Password", password);
    formData.append("Permissions", JSON.stringify(permissions));
    console.log("Name", name);
    console.log("Phone", phone);
    console.log("Email", email);
    console.log("Password", password);
    console.log("Permissions", JSON.stringify(permissions));

    const url = id
      ? "https://qcabs.net/qastaly/DashAPI/UpdateUser.php"
      : "https://qcabs.net/qastaly/DashAPI/AddUser.php";

    const res = await fetch(url, {
      method: "POST",
      headers: { token: dashboardUser.Token },
      body: formData
    });

    const response = await res.json();

    if(response.success){
      Swal.fire("تم!", id ? "تم تعديل المستخدم بنجاح" : "تم إضافة المستخدم بنجاح", "success");
      addForm.reset();
      bootstrap.Modal.getInstance(document.getElementById('addUserModal')).hide();
      getUsers();
    } else {
      throw new Error(response.message || "حدث خطأ");
    }

  } catch(err){
    Swal.fire({ toast:true, icon:"warning", title: err.message, position:"top-end", showConfirmButton:false, timer:3000, timerProgressBar:true });
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnText;
  }
});

let dataTable;

function showLoader() {
  const tbody = document.querySelector(`#UsersTable tbody`);
  tbody.innerHTML = `<tr><td colspan="5" class="text-center py-3">
    <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>
  </td></tr>`;
}

function getUsers() {
  showLoader();

  fetch("https://qcabs.net/qastaly/DashAPI/getAllUsers.php", {
    method: "GET",
    headers: { token: dashboardUser.Token }
  })
  .then(res => res.json())
  .then(result => {
    const data = result.data || [];

    if(data.length === 0){
      document.querySelector("#UsersTable tbody").innerHTML = `<tr><td colspan="5" class="text-center py-3">لا يوجد مستخدمين</td></tr>`;
      return;
    }

    const tableData = data.map((user,index) => [
      index+1,
      user.Name || "",
      user.Phone || "",
      user.Email || "",
      `<div class="d-flex justify-content-center gap-2">
         <button class="btn btn-sm btn-outline-primary" title="تعديل"
           onclick='editUser(${JSON.stringify(user)})'>
           <i class="fa-solid fa-pen"></i>
         </button>
         <button class="btn btn-sm btn-outline-danger" title="حذف"
           onclick="deleteUser('${user.UserID}')">
           <i class="fa-solid fa-trash"></i>
         </button>
       </div>`
    ]);

    const columns = [
      { title: "#" },
      { title: "الاسم" },
      { title: "الرقم" },
      { title: "الإيميل" },
      { title: "الإجراءات", className:"text-center", orderable:false }
    ];

    if(!dataTable){
      dataTable = $('#UsersTable').DataTable({
        data: tableData,
        columns: columns,
        dom: 'Bfrtip',
        responsive:true,
        pageLength:4,
        buttons:[
          { extend:'colvis', text:'اختيار الأعمدة' },
          { extend:'excelHtml5', text:'تصدير Excel', exportOptions:{columns:':visible'} },
          { extend:'print', text:'طباعة', exportOptions:{columns:':visible', stripHtml:false} }
        ],
        language:{ url:'//cdn.datatables.net/plug-ins/1.13.6/i18n/ar.json' }
      });
    } else {
      dataTable.clear().rows.add(tableData).draw();
    }
  })
  .catch(err=>{
    console.error(err);
    Swal.fire("خطأ!","حدث خطأ في الاتصال بالسيرفر","error");
  });
}

// حذف مستخدم
function deleteUser(id){
  Swal.fire({
    title:"تأكيد الحذف",
    text:"هل تريد حذف هذا المستخدم؟",
    icon:"warning",
    showCancelButton:true,
    confirmButtonColor:"#d33",
    cancelButtonColor:"#3085d6",
    confirmButtonText:"نعم، حذف",
    cancelButtonText:"إلغاء"
  }).then(result=>{
    if(result.isConfirmed){
      const formData = new FormData();
      formData.append("UserID", id);

      fetch("https://qcabs.net/qastaly/DashAPI/DeleteUser.php",{
        method:"POST",
        body:formData,
        headers:{ token: dashboardUser.Token }
      })
      .then(res=>res.json())
      .then(response=>{
        if(response.success){
          Swal.fire("تم الحذف!","تم حذف المستخدم بنجاح","success");
          getUsers();
        } else {
          Swal.fire("خطأ!", response.message || "لم يتم الحذف", "error");
        }
      })
      .catch(()=>Swal.fire("خطأ!","حدث خطأ في الاتصال بالسيرفر","error"));
    }
  });
}

// تعديل مستخدم
function editUser(user){
  const addModalEl = document.getElementById('addUserModal');
  const addModal = new bootstrap.Modal(addModalEl);

  document.getElementById("userId").value = user.UserID || "";
  document.getElementById("userName").value = user.Name || "";
  document.getElementById("userPhone").value = user.Phone || "";
  document.getElementById("userEmail").value = user.Email || "";
  document.getElementById("userPassword").value = user.Password || "";

  Array.from(document.querySelectorAll("#userPermissionsCheckboxes input[type=checkbox]")).forEach(cb=>{
    cb.checked = user.Permissions.includes(cb.value);
  });

  addModalEl.querySelector('.modal-title').textContent = "تعديل المستخدم";
  addModal.show();
}

// زر فتح مودال إضافة مستخدم
document.getElementById("addUserBtn").addEventListener("click", () => {
  const addModalEl = document.getElementById('addUserModal');
  const addModal = new bootstrap.Modal(addModalEl);

  addForm.reset();
  document.getElementById("userId").value = "";
  Array.from(document.querySelectorAll("#userPermissionsCheckboxes input[type=checkbox]")).forEach(cb=>cb.checked=false);
  addModalEl.querySelector('.modal-title').textContent = "إضافة مستخدم جديد";
  addModal.show();
});
