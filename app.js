const STORAGE_KEY = "parejo-data";

const state = {
  nameOne: "Diego",
  nameTwo: "Plata",
  anniversary: "",
  messages: [
    "Eres mi lugar seguro.",
    "Gracias por cada detalle.",
  ],
  roulette: [
    { label: "Cena sorpresa", nfc: "NFC-001" },
    { label: "Noche de pelis", nfc: "NFC-002" },
  ],
};

const selectors = {
  nameOne: document.getElementById("nameOne"),
  nameTwo: document.getElementById("nameTwo"),
  anniversary: document.getElementById("anniversary"),
  saveCouple: document.getElementById("saveCouple"),
  coupleTitle: document.getElementById("coupleTitle"),
  anniversaryText: document.getElementById("anniversaryText"),
  daysTogether: document.getElementById("daysTogether"),
  monthsTogether: document.getElementById("monthsTogether"),
  yearsTogether: document.getElementById("yearsTogether"),
  messagesList: document.getElementById("messagesList"),
  addMessage: document.getElementById("addMessage"),
  rouletteList: document.getElementById("rouletteList"),
  addRoulette: document.getElementById("addRoulette"),
  spinRoulette: document.getElementById("spinRoulette"),
  rouletteResult: document.getElementById("rouletteResult"),
};

const messageTemplate = document.getElementById("messageItemTemplate");
const rouletteTemplate = document.getElementById("rouletteItemTemplate");

const loadState = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  try {
    const parsed = JSON.parse(saved);
    Object.assign(state, parsed);
  } catch (error) {
    console.error("No se pudo cargar el estado", error);
  }
};

const saveState = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const calculateDiff = () => {
  if (!state.anniversary) {
    return { days: 0, months: 0, years: 0 };
  }
  const start = new Date(state.anniversary);
  const now = new Date();
  if (Number.isNaN(start.getTime())) {
    return { days: 0, months: 0, years: 0 };
  }

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.floor((now - start) / (1000 * 60 * 60 * 24));

  return { days: totalDays, months, years };
};

const renderHeader = () => {
  selectors.nameOne.value = state.nameOne;
  selectors.nameTwo.value = state.nameTwo;
  selectors.anniversary.value = state.anniversary;

  selectors.coupleTitle.textContent = `${state.nameOne} ❤ ${state.nameTwo}`;
  selectors.anniversaryText.textContent = state.anniversary
    ? `Juntos desde el ${formatDate(state.anniversary)}`
    : "Elige la fecha de aniversario";

  const diff = calculateDiff();
  selectors.daysTogether.textContent = diff.days;
  selectors.monthsTogether.textContent = diff.months;
  selectors.yearsTogether.textContent = diff.years;
};

const renderMessages = () => {
  selectors.messagesList.innerHTML = "";
  state.messages.forEach((message, index) => {
    const clone = messageTemplate.content.cloneNode(true);
    const input = clone.querySelector("input");
    const removeBtn = clone.querySelector("[data-action='remove']");

    input.value = message;
    input.addEventListener("input", (event) => {
      state.messages[index] = event.target.value;
      saveState();
    });

    removeBtn.addEventListener("click", () => {
      state.messages.splice(index, 1);
      saveState();
      renderMessages();
    });

    selectors.messagesList.appendChild(clone);
  });
};

const renderRoulette = () => {
  selectors.rouletteList.innerHTML = "";
  state.roulette.forEach((item, index) => {
    const clone = rouletteTemplate.content.cloneNode(true);
    const labelInput = clone.querySelector("[data-field='label']");
    const nfcInput = clone.querySelector("[data-field='nfc']");
    const removeBtn = clone.querySelector("[data-action='remove']");

    labelInput.value = item.label;
    nfcInput.value = item.nfc;

    labelInput.addEventListener("input", (event) => {
      state.roulette[index].label = event.target.value;
      saveState();
    });

    nfcInput.addEventListener("input", (event) => {
      state.roulette[index].nfc = event.target.value;
      saveState();
    });

    removeBtn.addEventListener("click", () => {
      state.roulette.splice(index, 1);
      saveState();
      renderRoulette();
    });

    selectors.rouletteList.appendChild(clone);
  });
};

const spinRoulette = () => {
  if (!state.roulette.length) {
    selectors.rouletteResult.textContent = "Agrega tiros antes de girar la ruleta.";
    return;
  }

  const choice = state.roulette[Math.floor(Math.random() * state.roulette.length)];
  selectors.rouletteResult.innerHTML = `Resultado: <strong>${choice.label}</strong><br />NFC: <strong>${choice.nfc || "Sin configurar"}</strong>`;
};

selectors.saveCouple.addEventListener("click", () => {
  state.nameOne = selectors.nameOne.value.trim() || "Nombre 1";
  state.nameTwo = selectors.nameTwo.value.trim() || "Nombre 2";
  state.anniversary = selectors.anniversary.value;
  saveState();
  renderHeader();
});

selectors.addMessage.addEventListener("click", () => {
  state.messages.push("Nuevo mensaje");
  saveState();
  renderMessages();
});

selectors.addRoulette.addEventListener("click", () => {
  state.roulette.push({ label: "Nuevo tiro", nfc: "" });
  saveState();
  renderRoulette();
});

selectors.spinRoulette.addEventListener("click", spinRoulette);

loadState();
renderHeader();
renderMessages();
renderRoulette();
