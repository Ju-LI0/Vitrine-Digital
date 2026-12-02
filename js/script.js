"use strict";

const productCards = [...document.querySelectorAll("[data-product-card]")];
const categoryButtons = [...document.querySelectorAll("[data-category]")].filter(
    (element) => element.classList.contains("category-button")
);
const searchInput = document.querySelector("#search-input");
const resultsCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const clearFiltersButton = document.querySelector("#clear-filters");
const menuToggle = document.querySelector(".menu-toggle");
const categoryNav = document.querySelector("#category-nav");
const menuLabel = menuToggle.querySelector(".sr-only");

const detailsModal = document.querySelector("#details-modal");
const modalImage = document.querySelector("#modal-image");
const modalCategory = document.querySelector("#modal-category");
const modalTitle = document.querySelector("#modal-title");
const modalDescription = document.querySelector("#modal-description");
const modalPrice = document.querySelector("#modal-price");
const modalSpecifications = document.querySelector("#modal-specifications");
const modalContact = document.querySelector("#modal-contact");

let activeCategory = "Todos";

productCards.forEach((card) => {
    const detailsButton = card.querySelector("[data-open-modal]");
    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = detailsButton.dataset.price;
    card.querySelector(".product-body > p").insertAdjacentElement("afterend", price);
});

function normalizeText(text) {
    return text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function updateResults() {
    const searchTerm = normalizeText(searchInput.value.trim());
    let visibleProducts = 0;

    productCards.forEach((card) => {
        const matchesCategory = activeCategory === "Todos"
            || card.dataset.category === activeCategory;
        const matchesSearch = !searchTerm
            || normalizeText(card.dataset.search).includes(searchTerm);
        const shouldShow = matchesCategory && matchesSearch;

        card.hidden = !shouldShow;
        if (shouldShow) visibleProducts += 1;
    });

    resultsCount.textContent = `${visibleProducts} ${visibleProducts === 1 ? "item encontrado" : "itens encontrados"}`;
    emptyState.hidden = visibleProducts !== 0;
}

function setActiveCategory(button) {
    categoryButtons.forEach((categoryButton) => {
        const isActive = categoryButton === button;
        categoryButton.classList.toggle("is-active", isActive);
        categoryButton.setAttribute("aria-pressed", String(isActive));
    });

    activeCategory = button.dataset.category;
    updateResults();
}

function clearFilters() {
    searchInput.value = "";
    const allButton = categoryButtons.find((button) => button.dataset.category === "Todos");
    setActiveCategory(allButton);
}

function openDetails(button) {
    const product = button.dataset;

    modalImage.src = product.image;
    modalImage.alt = product.alt;
    modalCategory.textContent = product.category;
    modalTitle.textContent = product.title;
    modalDescription.textContent = product.description;
    modalPrice.textContent = product.price;
    modalContact.href = `https://wa.me/5511984315379?text=${encodeURIComponent(`Olá! Gostaria de saber mais sobre ${product.title}.`)}`;

    modalSpecifications.replaceChildren();
    product.specifications.split("|").forEach((specification) => {
        const item = document.createElement("li");
        item.textContent = specification.trim();
        modalSpecifications.append(item);
    });

    if (typeof detailsModal.showModal === "function") {
        detailsModal.showModal();
    } else {
        detailsModal.setAttribute("open", "");
    }
}

function closeDetails() {
    if (typeof detailsModal.close === "function") {
        detailsModal.close();
    } else {
        detailsModal.removeAttribute("open");
    }
}

categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
        setActiveCategory(button);

        if (window.matchMedia("(max-width: 720px)").matches) {
            categoryNav.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuLabel.textContent = "Abrir categorias";
        }
    });
});

searchInput.addEventListener("input", updateResults);
clearFiltersButton.addEventListener("click", clearFilters);

document.querySelectorAll("[data-open-modal]").forEach((button) => {
    button.addEventListener("click", () => openDetails(button));
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", closeDetails);
});

detailsModal.addEventListener("click", (event) => {
    if (event.target === detailsModal) closeDetails();
});

document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.focus();
    }
});

menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    const shouldExpand = !isExpanded;
    menuToggle.setAttribute("aria-expanded", String(shouldExpand));
    categoryNav.classList.toggle("is-open", shouldExpand);
    menuLabel.textContent = shouldExpand ? "Fechar categorias" : "Abrir categorias";
});

updateResults();
