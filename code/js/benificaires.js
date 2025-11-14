window.YCD_requireSession && window.YCD_requireSession();

const hammenu = document.getElementById("menu-btn");
const icon = document.getElementById("menu-icon");
const menu = document.getElementById("menu");

if (hammenu && icon && menu) {
  hammenu.addEventListener("click", function () {
    if (icon.classList.contains("fa-bars")) {
      icon.className = "fa-solid fa-xmark";
      menu.classList.add("scale-y-100");
    } else {
      icon.className = "fa-solid fa-bars";
      menu.classList.remove("scale-y-100");
      menu.classList.add("scale-y-0");
    }
  });
}

const deconnect = document.getElementById("DECONNECT");
const usercirclebtn = document.getElementById("user-circle-btn");
const deconnectbtn = document.getElementById("DECONNECT-btn");
const deconnecticon = document.getElementById("deconnect-icon");

if (usercirclebtn && deconnect) {
  usercirclebtn.addEventListener("click", function () {
    deconnect.classList.toggle("scale-y-100");
  });
}

if (deconnectbtn && deconnecticon) {
  deconnectbtn.addEventListener("click", function () {
    deconnecticon.classList.remove("fa-toggle-on", "text-green-600");
    deconnecticon.classList.add("fa-toggle-off", "text-red-600");
    window.location.href = "connexion.html";
  });
}

const popup = document.getElementById("add-popup");
const addBtn = document.getElementById("add-benef-btn");
const cancelBtn = document.getElementById("cancel-btn");
const saveBtn = document.getElementById("save-benef-btn");
const list = document.getElementById("benef-list");

const appData = window.YCD_getData ? window.YCD_getData() : { beneficiaries: [] };
let beneficiaries = Array.isArray(appData.beneficiaries) ? appData.beneficiaries : [];

function renderList() {
  list.innerHTML = "";

  beneficiaries.forEach((benef) => {
    const card = document.createElement("div");
    card.className = "border rounded-3xl p-4 shadow-sm bg-gray-50";
    card.innerHTML = `
      <div class="flex justify-between">
        <div class="flex flex-col gap-1">
          <p class="font-semibold">${benef.name}</p>
          <p class="text-sm">RIB: ${benef.rib}</p>
          <p class="text-sm text-green-600 font-semibold">${benef.type}</p>
        </div>
      </div>`;
    list.appendChild(card);
  });

  if (!beneficiaries.length) {
    const empty = document.createElement("p");
    empty.className = "text-center text-sm text-gray-500";
    empty.textContent = "Aucun bénéficiaire pour le moment.";
    list.appendChild(empty);
  }
}

renderList();

addBtn.onclick = () => popup.classList.remove("hidden");
cancelBtn.onclick = () => popup.classList.add("hidden");

saveBtn.onclick = () => {
  const name = document.getElementById("benef-name").value.trim();
  const rib = document.getElementById("benef-rib").value.trim();
  const type = document.getElementById("benef-type").value;

  if (!name || !rib) return;

  beneficiaries.push({ name, rib, type });
  appData.beneficiaries = beneficiaries;
  window.YCD_setData(appData);
  renderList();

  document.getElementById("benef-name").value = "";
  document.getElementById("benef-rib").value = "";
  document.getElementById("benef-type").value = "Interne";
  popup.classList.add("hidden");
};
