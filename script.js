/**
 * EmployeeDrive Ultimate Pro - MULTI-LANGUAGE EDITION
 */

const DEPTS = [
  "IT",
  "HR",
  "Finance",
  "Marketing",
  "Sales",
  "Operations",
  "Customer Service",
  "Management",
  "Other",
];
const STATUS_OPTS = {
  ar: ["نشط", "إجازة", "مستقيل"],
  en: ["Active", "On Leave", "Resigned"],
};

const LANGS = {
  ar: {
    dir: "rtl",
    newBtn: "قائمة جديدة",
    historyLabel: "سجل أعمالك",
    colNum: "العدد",
    colName: "الاسم الثلاثي",
    colAge: "العمر",
    colDept: "القسم",
    colStatus: "الحالة",
    colHours: "ساعات العمل",
    colPhone: "الهاتف",
    colSalary: "الراتب",
    colAction: "إلغاء",
    addRowBtn: "+ إضافة موظف جديد للسجل",
    btnPreview: "✨ عرض القائمة السحرية",
    btnSave: "💾 حفظ السجل في الذاكرة",
    btnClear: "🗑️ مسح جميع السطور",
    modalTitle: "ملخص البيانات",
    btnClose: "إغلاق النافذة",
    draftTitle: "مسودة عمل رقم ",
    confirmDelete: "هل تريد حذف هذا الملف نهائياً؟",
    confirmClear: "هل أنت متأكد من مسح جميع السطور؟",
    emptyAlert: "يجب إضافة بيانات موظف واحد على الأقل!",
    loadMsg: "تحميل: ",
    saveMsg: "✓ تم الحفظ: ",
    newFileMsg: "ملف جديد (غير محفوظ)",
    deptPlaceholder: "القسم",
    statusPlaceholder: "الحالة",
    hoursPlaceholder: "الساعات",
    namePlaceholder: "ادخل الاسم الثلاثي",
    agePlaceholder: "السن (16+)",
    phonePlaceholder: "رقم الهاتف/الجوال",
    salaryPlaceholder: "الراتب الشهري",
    totalEmp: "إجمالي الموظفين",
    totalSal: "إجمالي الرواتب",
  },
  en: {
    dir: "ltr",
    newBtn: "New List",
    historyLabel: "Your History",
    colNum: "#",
    colName: "Full Name",
    colAge: "Age",
    colDept: "Department",
    colStatus: "Status",
    colHours: "Work Hours",
    colPhone: "Phone",
    colSalary: "Salary",
    colAction: "Del",
    addRowBtn: "+ Add New Employee",
    btnPreview: "✨ View Magic List",
    btnSave: "💾 Save to Memory",
    btnClear: "🗑️ Clear All Rows",
    modalTitle: "Data Summary",
    btnClose: "Close Window",
    draftTitle: "Draft #",
    confirmDelete: "Delete this file permanently?",
    confirmClear: "Clear all rows?",
    emptyAlert: "Add at least one employee!",
    loadMsg: "Loaded: ",
    saveMsg: "✓ Saved: ",
    newFileMsg: "New File (Unsaved)",
    deptPlaceholder: "Dept",
    statusPlaceholder: "Status",
    hoursPlaceholder: "Hrs",
    namePlaceholder: "Enter Employee Name",
    agePlaceholder: "Age (16+)",
    phonePlaceholder: "Phone Number",
    salaryPlaceholder: "Monthly Salary",
    totalEmp: "Total Employees",
    totalSal: "Total Salary",
  },
};

let currentLang = localStorage.getItem("emp_drive_lang") || "ar";
let currentCurrency = localStorage.getItem("emp_drive_curr") || "SAR";
const CURRENCY_MAP = {
  SAR: "ر.س",
  USD: "$",
  EGP: "ج.م",
  EUR: "€",
};

// --- APP STATE ---
let projects = JSON.parse(localStorage.getItem("emp_drive_v10")) || [];
let activeId = null;

// --- DOM ELEMENTS ---
const fieldsList = document.getElementById("fieldsList");
const projectsGrid = document.getElementById("projectsGrid");
const listTitleInput = document.getElementById("listTitle");
const modal = document.getElementById("modalOverlay");
const resultBody = document.getElementById("resultBody");
const badge = document.getElementById("lastSaveText");

function init() {
  applyLanguage();
  document.getElementById("currencySelector").value = currentCurrency;
  renderHistory();
  updateClock();
  setInterval(updateClock, 1000);
  startNew();
}

function applyLanguage() {
  const l = LANGS[currentLang];
  document.documentElement.lang = currentLang;
  document.body.style.direction = l.dir;
  document.getElementById("langToggle").textContent =
    currentLang === "ar" ? "EN" : "عربي";

  document.body.classList.remove("rtl", "ltr");
  document.body.classList.add(l.dir);

  localStorage.setItem("emp_drive_lang", currentLang);

  // 1. ترجمة العناصر الثابتة التي تحمل data-i18n
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (l[key]) el.textContent = l[key];
  });

  // 2. تحديث التلميحات (Placeholders) لكل الإنفوتات الموجودة
  const rows = fieldsList.querySelectorAll(".table-row-styled");
  rows.forEach((row) => {
    const nameIn = row.querySelector(".name-in");
    const ageIn = row.querySelector(".age-in");
    const phoneIn = row.querySelector(".phone-in");
    const salaryIn = row.querySelector(".salary-in");
    const deptIn = row.querySelector(".dept-in");
    const statusIn = row.querySelector(".status-in");

    if (nameIn) nameIn.placeholder = l.namePlaceholder;
    if (ageIn) ageIn.placeholder = l.agePlaceholder;
    if (phoneIn) phoneIn.placeholder = l.phonePlaceholder;
    if (salaryIn) salaryIn.placeholder = l.salaryPlaceholder;
    const hoursIn = row.querySelector(".hours-in");
    if (hoursIn) hoursIn.placeholder = l.hoursPlaceholder;

    // تحديث خيارات التنسيق للقسم (الكلمة الأولى فقط)
    if (deptIn) deptIn.options[0].textContent = l.deptPlaceholder;

    // تحديث خيارات الحالة بالكامل لأنها مترجمة
    if (statusIn) {
      const currentVal = statusIn.value;
      statusIn.innerHTML =
        `<option value="">${l.statusPlaceholder}</option>` +
        STATUS_OPTS[currentLang]
          .map(
            (s) =>
              `<option value="${s}" ${currentVal === s ? "selected" : ""}>${s}</option>`,
          )
          .join("");
    }
  });

  // 3. تحديث عنوان المسودة إذا لم يتم تغييره يدوياً
  const currentTitle = listTitleInput.value;
  if (
    currentTitle.includes("مسودة عمل رقم") ||
    currentTitle.includes("Draft #")
  ) {
    const num = currentTitle.match(/\d+/);
    if (num) listTitleInput.value = l.draftTitle + num[0];
  }

  // 4. تحديث الـ Badge والإحصائيات
  if (
    badge.textContent.includes("ملف جديد") ||
    badge.textContent.includes("New File")
  ) {
    badge.textContent = l.newFileMsg;
  }

  updateStats();
  renderHistory();
  updateClock();
}

function updateClock() {
  const now = new Date();
  const clock = document.getElementById("dashClock");
  if (clock)
    clock.textContent = now.toLocaleTimeString(
      currentLang === "ar" ? "ar-SA" : "en-US",
    );
}

// --- SIDEBAR TOGGLE ---
document.getElementById("sidebarToggle").onclick = () => {
  document.body.classList.toggle("sidebar-collapsed");
};

document.getElementById("langToggle").onclick = () => {
  currentLang = currentLang === "ar" ? "en" : "ar";
  applyLanguage();
};

document.getElementById("currencySelector").onchange = (e) => {
  currentCurrency = e.target.value;
  localStorage.setItem("emp_drive_curr", currentCurrency);
  updateStats();
};

// --- DATA PERSISTENCE ---
function renderHistory() {
  projectsGrid.innerHTML = "";
  projects.forEach((p) => {
    const item = document.createElement("div");
    item.className = `history-item ${activeId === p.id ? "active" : ""}`;
    item.innerHTML = `
            <div onclick="loadProject('${p.id}')" style="flex:1;">
                <span style="font-weight:700;">${p.title}</span>
            </div>
            <div class="del-small" onclick="deleteProject(event, '${p.id}')" style="color: #ef4444; font-weight:900;">✕</div>
        `;
    projectsGrid.appendChild(item);
  });
}

function saveToDB() {
  const data = collectData();
  const project = {
    id: activeId,
    title: listTitleInput.value || LANGS[currentLang].draftTitle + "???",
    updatedAt: new Date().toLocaleString(
      currentLang === "ar" ? "ar-SA" : "en-US",
    ),
    data: data,
  };

  const idx = projects.findIndex((p) => p.id === activeId);
  if (idx > -1) projects[idx] = project;
  else projects.push(project);

  localStorage.setItem("emp_drive_v10", JSON.stringify(projects));
  badge.textContent = LANGS[currentLang].saveMsg + project.updatedAt;
  renderHistory();
}

function deleteProject(e, id) {
  e.stopPropagation();
  if (confirm(LANGS[currentLang].confirmDelete)) {
    projects = projects.filter((p) => p.id !== id);
    localStorage.setItem("emp_drive_v10", JSON.stringify(projects));
    if (id === activeId) startNew();
    else renderHistory();
  }
}

// --- EDITOR ENGINE ---
function startNew() {
  activeId = Date.now().toString();
  const count = projects.length + 1;
  listTitleInput.value = LANGS[currentLang].draftTitle + count;
  fieldsList.innerHTML = "";
  badge.textContent = LANGS[currentLang].newFileMsg;
  createRow();
  renderHistory();
}

function loadProject(id) {
  const p = projects.find((pr) => pr.id === id);
  if (!p) return;
  activeId = id;
  listTitleInput.value = p.title;
  fieldsList.innerHTML = "";
  p.data.forEach((emp) => createRow(emp));
  badge.textContent = LANGS[currentLang].loadMsg + p.updatedAt;
  renderHistory();
}

function createRow(val = null) {
  const idx = fieldsList.querySelectorAll(".table-row-styled").length + 1;
  const row = document.createElement("div");
  row.className = "table-row-styled";

  row.innerHTML = `
        <div style="font-weight: 900; color: var(--primary); text-align: center;">${idx}</div>
        <input type="text" class="input-luxury name-in" placeholder="${LANGS[currentLang].namePlaceholder}" value="${val ? val.name : ""}" 
               oninput="this.value = this.value.replace(/[0-9]/g, '')" />
        <input type="number" class="input-luxury age-in" placeholder="${LANGS[currentLang].agePlaceholder}" min="16" value="${val ? val.age : ""}" 
               oninput="if(this.value < 0) this.value = '';" />
        <select class="input-luxury dept-in">
            <option value="">${LANGS[currentLang].deptPlaceholder}</option>
            ${DEPTS.map((d) => `<option value="${d}" ${val?.dept === d ? "selected" : ""}>${d}</option>`).join("")}
        </select>
        <select class="input-luxury status-in">
            <option value="">${LANGS[currentLang].statusPlaceholder}</option>
            ${STATUS_OPTS[currentLang].map((s) => `<option value="${s}" ${val?.status === s ? "selected" : ""}>${s}</option>`).join("")}
        </select>
        <input type="number" class="input-luxury hours-in" placeholder="${LANGS[currentLang].hoursPlaceholder}" min="0" max="16" value="${val ? val.hours : ""}" 
               oninput="if(this.value < 0) this.value = 0; if(this.value > 16) this.value = 16;" />
        <input type="tel" class="input-luxury phone-in" placeholder="${LANGS[currentLang].phonePlaceholder}" value="${val ? val.phone : ""}" 
               oninput="this.value = this.value.replace(/[^0-9]/g, '')" />
        <input type="number" class="input-luxury salary-in" placeholder="${LANGS[currentLang].salaryPlaceholder}" value="${val ? val.salary : ""}" 
               oninput="if(this.value < 0) this.value = 0; updateStats();" />
        <button class="row-del-btn" onclick="this.parentElement.remove(); renumber(); updateStats();">✕</button>
    `;
  fieldsList.appendChild(row);
  updateStats();
}

function updateStats() {
  const data = collectData();
  const currSym = CURRENCY_MAP[currentCurrency];
  document.getElementById("statCount").textContent = data.length;
  const total = data.reduce((sum, e) => sum + (parseFloat(e.salary) || 0), 0);
  document.getElementById("statSalary").textContent =
    total.toLocaleString() + " " + currSym;
}

function renumber() {
  fieldsList.querySelectorAll(".table-row-styled").forEach((row, i) => {
    row.querySelector("div").textContent = i + 1;
  });
}

function collectData() {
  const rows = fieldsList.querySelectorAll(".table-row-styled");
  const data = [];
  rows.forEach((row, i) => {
    const nameIn = row.querySelector(".name-in");
    if (!nameIn) return; // Skip header
    const name = nameIn.value.trim();
    if (name) {
      data.push({
        name,
        age: row.querySelector(".age-in").value,
        dept: row.querySelector(".dept-in").value,
        status: row.querySelector(".status-in").value,
        hours: row.querySelector(".hours-in").value,
        phone: row.querySelector(".phone-in").value,
        salary: row.querySelector(".salary-in").value,
      });
    }
  });
  return data;
}

function exportFile(format = "xlsx") {
  const data = collectData();
  if (data.length === 0) return alert(LANGS[currentLang].emptyAlert);

  const worksheetData = data.map((e, i) => ({
    [LANGS[currentLang].colNum]: i + 1,
    [LANGS[currentLang].colName]: e.name,
    [LANGS[currentLang].colAge]: e.age || "—",
    [LANGS[currentLang].colDept]: e.dept || "—",
    [LANGS[currentLang].colStatus]: e.status || "—",
    [LANGS[currentLang].colHours]: e.hours || "—",
    [LANGS[currentLang].colPhone]: e.phone || "—",
    [LANGS[currentLang].colSalary]:
      (e.salary || 0) + " " + CURRENCY_MAP[currentCurrency],
  }));

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Employees");

  if (format === "csv") {
    const csvContent = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${listTitleInput.value}.csv`;
    link.click();
  } else {
    XLSX.writeFile(workbook, `${listTitleInput.value}.xlsx`);
  }
}

// --- UI INTERACTIONS ---
document.getElementById("newProjectBtn").onclick = startNew;
document.getElementById("addRowBtn").onclick = () => createRow();
document.getElementById("saveProjectBtn").onclick = saveToDB;

document.getElementById("previewBtn").onclick = () => {
  const data = collectData();
  if (data.length === 0) return alert(LANGS[currentLang].emptyAlert);

  resultBody.innerHTML = "";
  data.forEach((e, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td style="font-weight: 800; color: #fff;">${e.name}</td>
            <td style="color: var(--text-muted);">${e.age}</td>
            <td style="color: var(--secondary); font-weight: 800;">${e.dept}</td>
            <td style="font-weight: 800; color: ${e.status.includes("نشط") || e.status.includes("Active") ? "#fbbf24" : "#ff4b4b"}">${e.status}</td>
            <td style="color: #60a5fa; font-weight: 800;">${e.hours}h</td>
            <td style="color: var(--text-dim); font-family: 'Outfit';">${e.phone}</td>
            <td style="color: var(--accent-gold); font-weight: 900;">${e.salary} ${CURRENCY_MAP[currentCurrency]}</td>
        `;
    resultBody.appendChild(tr);
  });

  modal.classList.add("open");
};

document.getElementById("closeModalBtn").onclick = () =>
  modal.classList.remove("open");
document.getElementById("exportExcelBtn").onclick = () => exportFile("xlsx");
document.getElementById("exportCSVBtn").onclick = () => exportFile("csv");

document.getElementById("clearBtn").onclick = () => {
  if (confirm(LANGS[currentLang].confirmClear)) {
    fieldsList.innerHTML = "";
    createRow();
  }
};

init();
