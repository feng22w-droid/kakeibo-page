const STORAGE_KEY = "kakeibo-entries";

const form = document.querySelector("form");
const tbody = document.querySelector("tbody");
const totalOutput = document.querySelector("output");

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isEntry);
  } catch {
    return [];
  }
}

function isEntry(entry) {
  if (!entry || typeof entry !== "object") {
    return false;
  }
  const amount = entry.amount;
  return (
    typeof entry.date === "string" &&
    entry.date !== "" &&
    typeof entry.item === "string" &&
    entry.item !== "" &&
    (entry.type === "支出" || entry.type === "収支") &&
    Number.isInteger(amount) &&
    amount >= 0
  );
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function calculateTotal(entries) {
  return entries.reduce((total, entry) => {
    if (entry.type === "支出") {
      return total - entry.amount;
    }
    return total + entry.amount;
  }, 0);
}

function render(entries) {
  tbody.replaceChildren();

  if (entries.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "登録されたデータはありません";
    row.append(cell);
    tbody.append(row);
  } else {
    for (const entry of entries) {
      const row = document.createElement("tr");
      for (const value of [entry.date, entry.item, entry.type, `${entry.amount}円`]) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      tbody.append(row);
    }
  }

  totalOutput.textContent = String(calculateTotal(entries));
}

function readEntry() {
  const data = new FormData(form);
  const date = String(data.get("date") ?? "").trim();
  const item = String(data.get("item") ?? "").trim();
  const type = String(data.get("type") ?? "");
  const amountText = String(data.get("amount") ?? "").trim();
  const amount = Number(amountText);

  if (!date || !item || (type !== "支出" && type !== "収支")) {
    return null;
  }
  if (amountText === "" || !Number.isInteger(amount) || amount < 0) {
    return null;
  }

  return { date, item, type, amount };
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const entry = readEntry();
  if (!entry) {
    return;
  }

  const entries = loadEntries();
  entries.push(entry);
  saveEntries(entries);
  render(loadEntries());
  form.reset();
});

render(loadEntries());
