"use strict";


/* Настройка фильтров блюд */

document.querySelectorAll(".filters").forEach(filtersBlock => {

    filtersBlock.addEventListener("click", event => {

        const clickedButton = event.target.closest(

            "button[data-kind]"

        );

        if (!clickedButton) {

            return;

        }


        /* Определяем категорию блюд */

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


        /* Проверяем, был ли фильтр активен */

        const wasActive = clickedButton.classList.contains(

            "active"

        );


        /* Отключаем все фильтры категории */

        filtersBlock

            .querySelectorAll("button[data-kind]")

            .forEach(button => {

                button.classList.remove("active");

                button.setAttribute(

                    "aria-pressed",

                    "false"

                );

            });


        let selectedKind = null;


        /* Активируем выбранный фильтр */

        if (!wasActive) {

            clickedButton.classList.add("active");

            clickedButton.setAttribute(

                "aria-pressed",

                "true"

            );

            selectedKind = clickedButton.dataset.kind;

        }


        /* Фильтруем карточки блюд */

        dishesBlock

            .querySelectorAll("[data-dish]")

            .forEach(card => {

                card.hidden = (

                    selectedKind !== null &&

                    card.dataset.kind !== selectedKind

                );

            });

    });

});