
"use strict";

const selectedDishes = {};

const menu = document.querySelector("main");
const orderForm = document.querySelector("#order-form");
const orderEmpty = document.querySelector("#order-empty");
const orderList = document.querySelector("#order-list");
const orderTotal = document.querySelector("#order-total");
const totalPrice = document.querySelector("#total-price");

const categories = [
    {
        id: "soup",
        name: "Суп",
        emptyText: "Блюдо не выбрано"
    },
    {
        id: "main",
        name: "Главное блюдо",
        emptyText: "Блюдо не выбрано"
    },
    {
        id: "salad",
        name: "Салат или стартер",
        emptyText: "Блюдо не выбрано"
    },
    {
        id: "drink",
        name: "Напиток",
        emptyText: "Напиток не выбран"
    },
    {
        id: "dessert",
        name: "Десерт",
        emptyText: "Десерт не выбран"
    }
];

const orderInputs = {
    soup: document.querySelector("#selected-soup"),
    main: document.querySelector("#selected-main"),
    salad: document.querySelector("#selected-salad"),
    drink: document.querySelector("#selected-drink"),
    dessert: document.querySelector("#selected-dessert")
};

// Выбор блюда.
menu.addEventListener("click", (event) => {
    const card = event.target.closest("[data-dish]");

    if (!card || !menu.contains(card)) {
        return;
    }

    const dish = dishes.find((item) => {
        return item.keyword === card.dataset.dish;
    });

    if (!dish) {
        return;
    }

    selectedDishes[dish.category] = dish;

    updateOrder();
});

// Обновление состава заказа.
function updateOrder() {
    categories.forEach((category) => {
        const input = orderInputs[category.id];
        const dish = selectedDishes[category.id];

        input.value = dish
            ? `${dish.name} — ${dish.price} ₽`
            : "";
    });

    const selected = Object.values(selectedDishes);

    if (selected.length === 0) {
        orderEmpty.hidden = false;
        orderList.hidden = true;
        orderTotal.hidden = true;

        orderList.replaceChildren();
        totalPrice.textContent = "0";

        return;
    }

    orderEmpty.hidden = true;
    orderList.hidden = false;
    orderTotal.hidden = false;

    orderList.replaceChildren();

    categories.forEach((category) => {
        const block = document.createElement("div");

        block.classList.add("order-category");

        const title = document.createElement("h4");
        title.textContent = category.name;

        block.append(title);

        const dish = selectedDishes[category.id];

        if (dish) {
            const name = document.createElement("p");
            name.textContent = dish.name;

            const price = document.createElement("p");
            price.textContent = `${dish.price} ₽`;

            block.append(name, price);
        } else {
            const empty = document.createElement("p");
            empty.textContent = category.emptyText;

            block.append(empty);
        }

        orderList.append(block);
    });

    calculateTotal();
}

// Расчёт итоговой стоимости.
function calculateTotal() {
    let total = 0;

    Object.values(selectedDishes).forEach((dish) => {
        total += dish.price;
    });

    totalPrice.textContent = String(total);
}

// Сброс формы и фильтров.
orderForm.addEventListener("reset", () => {
    Object.keys(selectedDishes).forEach((categoryId) => {
        delete selectedDishes[categoryId];
    });

    // Обновляем интерфейс после стандартного сброса формы.
    setTimeout(updateOrder, 0);

    document
        .querySelectorAll(".filter-btn.active")
        .forEach((button) => {
            button.classList.remove("active");
        });

    document
        .querySelectorAll("[data-menu-category] [data-dish]")
        .forEach((card) => {
            card.hidden = false;
        });

    document
        .querySelector(".order-notification-overlay")
        ?.remove();
});

// Проверка состава заказа.
function getOrderValidationMessage() {
    const hasSoup = Boolean(selectedDishes.soup);
    const hasMain = Boolean(selectedDishes.main);
    const hasSalad = Boolean(selectedDishes.salad);
    const hasDrink = Boolean(selectedDishes.drink);
    const hasDessert = Boolean(selectedDishes.dessert);

    const hasAnyDish =
        hasSoup ||
        hasMain ||
        hasSalad ||
        hasDrink ||
        hasDessert;

    if (!hasAnyDish) {
        return "Ничего не выбрано. Выберите блюда для заказа";
    }

    if (!hasMain && !hasSoup && !hasSalad) {
        return "Выберите главное блюдо";
    }

    if (hasSoup && !hasMain && !hasSalad) {
        return "Выберите главное блюдо/салат/стартер";
    }

    if (hasSalad && !hasSoup && !hasMain) {
        return "Выберите суп или главное блюдо";
    }

    if (!hasDrink) {
        return "Выберите напиток";
    }

    // Допустимые комбо.
    if (hasMain || (hasSoup && hasSalad)) {
        return "";
    }

    return "Выберите главное блюдо/салат/стартер";
}

// Уведомление об ошибке.
function showOrderNotification(message) {
    const previous = document.querySelector(
        ".order-notification-overlay"
    );

    if (previous) {
        previous.remove();
    }

    const overlay = document.createElement("div");
    overlay.className = "order-notification-overlay";

    const notification = document.createElement("div");
    notification.className = "order-notification";

    notification.setAttribute("role", "alertdialog");
    notification.setAttribute("aria-modal", "true");
    notification.setAttribute(
        "aria-label",
        "Проверка состава заказа"
    );

    const text = document.createElement("p");
    text.textContent = message;

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.textContent = "Окей";

    closeButton.addEventListener("click", () => {
        overlay.remove();
    });

    notification.append(text, closeButton);
    overlay.append(notification);

    document.body.append(overlay);

    closeButton.focus();
}

// Проверка перед отправкой формы.
orderForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const validationMessage = getOrderValidationMessage();

    if (validationMessage) {
        showOrderNotification(validationMessage);
        return;
    }

    if (!orderForm.reportValidity()) {
        return;
    }

    // Отправляем POST на httpbin.org.
    orderForm.submit();
});
