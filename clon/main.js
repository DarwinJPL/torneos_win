// Interacciones de Torneos Win (JavaScript puro, sin dependencias)

/**
 * Normaliza texto para búsquedas sin distinguir mayúsculas ni tildes.
 * @param {string} value
 * @returns {string}
 */
function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * 1. Menú móvil accesible (funciona en las 3 pantallas a 375 px).
 */
function setupMobileMenu() {
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.getElementById("main-nav");
  if (!menuToggle || !mainNav) return;

  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Cerrar el menú con Escape para mejorar la navegación por teclado
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mainNav.classList.contains("open")) {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.focus();
    }
  });
}

/**
 * 2. Filtro en vivo de torneos en listado.html.
 */
function setupTournamentSearch() {
  const searchInput = document.getElementById("tournament-search");
  const listContainer = document.getElementById("tournaments-list");
  if (!searchInput || !listContainer) return;

  const cards = Array.from(listContainer.querySelectorAll(".card"));
  const emptyMsg = document.createElement("p");
  emptyMsg.className = "empty-state";
  emptyMsg.textContent = "No se encontraron torneos que coincidan con tu búsqueda.";
  emptyMsg.hidden = true;
  listContainer.after(emptyMsg);

  searchInput.addEventListener("input", () => {
    const query = normalizeText(searchInput.value);
    let visibleCount = 0;

    for (const card of cards) {
      const searchable = normalizeText(
        `${card.dataset.search ?? ""} ${card.textContent ?? ""}`,
      );
      const matches = query === "" || searchable.includes(query);
      card.hidden = !matches;
      if (matches) visibleCount++;
    }

    emptyMsg.hidden = visibleCount > 0;
  });
}

/**
 * 3. Filtro en vivo de equipos en la tabla de posiciones de detalle.html.
 */
function setupTeamSearch() {
  const searchInput = document.getElementById("team-search");
  const tbody = document.getElementById("standings-body");
  if (!searchInput || !tbody) return;

  const rows = Array.from(tbody.querySelectorAll("tr"));
  const emptyRow = document.createElement("tr");
  emptyRow.className = "empty-row";
  emptyRow.hidden = true;
  const emptyCell = document.createElement("td");
  emptyCell.colSpan = 8;
  emptyCell.textContent = "No se encontraron participantes con ese nombre.";
  emptyRow.appendChild(emptyCell);
  tbody.appendChild(emptyRow);

  searchInput.addEventListener("input", () => {
    const query = normalizeText(searchInput.value);
    let visibleCount = 0;

    for (const row of rows) {
      const text = normalizeText(row.textContent ?? "");
      const matches = query === "" || text.includes(query);
      row.hidden = !matches;
      if (matches) visibleCount++;
    }

    emptyRow.hidden = visibleCount > 0;
  });
}

/**
 * 4. Selección accesible (clic y teclado) en las llaves de detalle.html.
 */
function setupBracketSelection() {
  const matchCards = Array.from(document.querySelectorAll(".match-card"));
  if (matchCards.length === 0) return;

  function toggleCard(selectedCard) {
    const wasSelected = selectedCard.classList.contains("selected");
    for (const card of matchCards) {
      card.classList.remove("selected");
      card.setAttribute("aria-pressed", "false");
    }
    if (!wasSelected) {
      selectedCard.classList.add("selected");
      selectedCard.setAttribute("aria-pressed", "true");
    }
  }

  for (const card of matchCards) {
    card.setAttribute("role", "button");
    card.setAttribute("aria-pressed", "false");

    card.addEventListener("click", () => toggleCard(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleCard(card);
      }
    });
  }
}

setupMobileMenu();
setupTournamentSearch();
setupTeamSearch();
setupBracketSelection();
