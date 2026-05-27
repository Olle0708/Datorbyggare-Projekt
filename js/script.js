let componentsData;

async function getComponents() {
  const response = await fetch("../data/components.json");
  componentsData = await response.json();
  populateAllSelects();
  updateSummary();
}

function createOption(item) {
  const option = document.createElement("option");
  option.value = item.id;
  option.textContent = `${item.name} (${item.price} SEK)`;
  if(item.socket) option.dataset.socket = item.socket;
  if(item.ramType) option.dataset.ramtype = item.ramType;
  if(item.psuRequirement) option.dataset.psu = item.psuRequirement;
  if(item.watt) option.dataset.watt = item.watt;
  return option;
}

function populateSelect(selectId, items) {
  const select = document.getElementById(selectId);
  select.innerHTML = "";
  select.appendChild(createOption({id:"", name:"-- Välj --", price:""}));
  items.forEach(item => select.appendChild(createOption(item)));
}

function populateAllSelects() {
  populateSelect("cpuSelect", componentsData.cpu);
  populateSelect("gpuSelect", componentsData.gpu);
  populateSelect("ramSelect", componentsData.ram);
  populateSelect("mbSelect", componentsData.motherboard);
  populateSelect("psuSelect", componentsData.psu);
  populateSelect("ssdSelect", componentsData.ssd);
  populateSelect("chassiSelect", componentsData.chassi);
  populateSelect("cpuCoolerSelect", componentsData.cpuCooler);
}

function filterCompatibility() {
  const mbSelect = document.getElementById("mbSelect");
  const psuSelect = document.getElementById("psuSelect");

  const selectedMb = componentsData.motherboard.find(mb => mb.id == mbSelect.value);
  const selectedPSU = componentsData.psu.find(psu => psu.id == psuSelect.value);

  // CPU filter
  Array.from(document.getElementById("cpuSelect").options).forEach(opt => {
    if(!selectedMb) opt.disabled = false;
    else opt.disabled = opt.dataset.socket && opt.dataset.socket !== selectedMb.socket;
    if(opt.disabled && opt.selected) opt.selected = false;
  });

  // RAM filter
  Array.from(document.getElementById("ramSelect").options).forEach(opt => {
    if(!selectedMb) opt.disabled = false;
    else opt.disabled = opt.dataset.ramtype && opt.dataset.ramtype !== selectedMb.ramType;
    if(opt.disabled && opt.selected) opt.selected = false;
  });

  // GPU filter
  Array.from(document.getElementById("gpuSelect").options).forEach(opt => {
    if(!selectedPSU) opt.disabled = false;
    else opt.disabled = opt.dataset.psu && parseInt(opt.dataset.psu) > selectedPSU.watt;
    if(opt.disabled && opt.selected) opt.selected = false;
  });
}

function updateSummary() {
  const summary = document.getElementById("summary");
  summary.innerHTML = "";
  let total = 0;

  ["cpuSelect","gpuSelect","ramSelect","mbSelect","psuSelect","ssdSelect","chassiSelect","cpuCoolerSelect"].forEach(id => {
    const sel = document.getElementById(id);
    const val = sel.value;
    if(val) {
      let comp = null;
      for(const type in componentsData) {
        comp = componentsData[type].find(c => c.id == val);
        if(comp) break;
      }
      if(comp) {
        summary.innerHTML += `<li>${comp.name} - ${comp.price} SEK</li>`;
        total += comp.price;
      }
    }
  });

  document.getElementById("totalPrice").textContent = total;
}

// Init
getComponents().then(() => {
  ["cpuSelect","gpuSelect","ramSelect","mbSelect","psuSelect","ssdSelect","chassiSelect","cpuCoolerSelect"].forEach(id => {
    document.getElementById(id).addEventListener("change", () => {
      filterCompatibility();
      updateSummary();
    });
  });
});