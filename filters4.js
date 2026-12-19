
"use strict";

document.querySelectorAll(".filters").forEach((filtersBlock) => {
    filtersBlock.addEventListener("click", (event) => {

        const clickedButton = event.target.closest(
            "button[data-kind]"
        );

        if (!clickedButton) {
            return;
        }

        const section = clickedButton.closest(
            "[data-category-section]"
        );

        if (!section) {
            return;
        }

        const dishesBlock = section.querySelector(
            "[data-menu-category]"
        );

        if (!dishesBlock) {
            return;
        }

        const wasActive = clickedButton.classList.contains(
            "active"
        );

        // Сначала отключаем все фильтры категории.
        filtersBlock
            .querySelectorAll("button[data-kind]")
            .forEach((button) => {
                button.classList.remove("active");
            });

        let selectedKind = null;

        if (!wasActive) {
            clickedButton.classList.add("active");
            selectedKind = clickedButton.dataset.kind;
        }

        // Фильтруем карточки, полученные из API.
        dishesBlock
            .querySelectorAll("[data-dish]")
            .forEach((card) => {
                card.hidden = (
                    selectedKind !== null &&
                    card.dataset.kind !== selectedKind
                );
            });
    });
});
