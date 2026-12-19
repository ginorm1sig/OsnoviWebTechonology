const selectedDishes = {};

const menu = document.querySelector("main");
const orderForm = document.querySelector("#order-form");
const orderEmpty = document.querySelector("#order-empty");
const orderList = document.querySelector("#order-list");
const orderTotal = document.querySelector("#order-total");
const totalPrice = document.querySelector("#total-price");

/* Категории блюд в заказе. */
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

/* Скрытые поля для отправки заказа. */
const orderInputs = {
    soup: document.querySelector("#selected-soup"),
    main: document.querySelector("#selected-main"),
    salad: document.querySelector("#selected-salad"),
    drink: document.querySelector("#selected-drink"),
    dessert: document.querySelector("#selected-dessert")
};

/* =========================================
   ВЫБОР БЛЮД
   ========================================= */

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

    /* Выбор нового блюда заменяет старое в той же категории. */
    selectedDishes[dish.category] = dish;

    updateOrder();
});

/* =========================================
   ОБНОВЛЕНИЕ СОСТАВА ЗАКАЗА
   ========================================= */

function updateOrder() {
    /* Заполняем скрытые поля формы. */
    categories.forEach((category) => {
        const input = orderInputs[category.id];
        const dish = selectedDishes[category.id];

        input.value = dish
            ? `${dish.name} — ${dish.price} ₽`
            : "";
    });

    const selected = Object.values(selectedDishes);

    /* Если ничего не выбрано, показываем пустой заказ. */
    if (selected.length === 0) {
        orderEmpty.hidden = false;
        orderList.hidden = true;
        orderTotal.hidden = true;

        orderList.innerHTML = "";
        totalPrice.textContent = "0";

        return;
    }

    orderEmpty.hidden = true;
    orderList.hidden = false;
    orderTotal.hidden = false;

    orderList.innerHTML = "";

    /* Показываем все категории заказа. */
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

/* =========================================
   ПОДСЧЁТ СТОИМОСТИ
   ========================================= */

function calculateTotal() {
    let total = 0;

    Object.values(selectedDishes).forEach((dish) => {
        total += dish.price;
    });

    totalPrice.textContent = String(total);
}

/* =========================================
   СБРОС ЗАКАЗА И ФИЛЬТРОВ
   ========================================= */

orderForm.addEventListener("reset", () => {
    /* Удаляем выбранные блюда. */
    Object.keys(selectedDishes).forEach((categoryId) => {
        delete selectedDishes[categoryId];
    });

    updateOrder();

    /* Убираем выделение фильтров. */
    document.querySelectorAll(".filter-btn.active").forEach((button) => {
        button.classList.remove("active");
    });

    /* Показываем все карточки блюд. */
    document.querySelectorAll(
        "[data-menu-category] [data-dish]"
    ).forEach((card) => {
        card.hidden = false;
    });

    /* Закрываем уведомление, если оно открыто. */
    const existingNotification = document.querySelector(
        ".order-notification-overlay"
    );

    if (existingNotification) {
        existingNotification.remove();
    }
});

/* =========================================
   ПРОВЕРКА СОСТАВА ЗАКАЗА
   ========================================= */

/*
 * Возвращает сообщение об ошибке.
 * Если состав заказа подходит, возвращает пустую строку.
 */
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

    /* 1. Не выбрано ни одного блюда. */
    if (!hasAnyDish) {
        return "Ничего не выбрано. Выберите блюда для заказа";
    }

    /*
     * 2. Выбран только напиток и/или десерт.
     * Сначала необходимо выбрать основное блюдо,
     * суп или салат.
     */
    if (!hasMain && !hasSoup && !hasSalad) {
        return "Выберите главное блюдо";
    }

    /*
     * 3. Есть суп, но нет главного блюда и салата.
     * Сначала дополняем еду, затем проверяем напиток.
     */
    if (hasSoup && !hasMain && !hasSalad) {
        return "Выберите главное блюдо/салат/стартер";
    }

    /*
     * 4. Есть салат, но нет супа и главного блюда.
     */
    if (hasSalad && !hasSoup && !hasMain) {
        return "Выберите суп или главное блюдо";
    }

    /*
     * 5. Основная еда уже выбрана, но напитка нет.
     */
    if (!hasDrink) {
        return "Выберите напиток";
    }

    /*
     * Допустимые сочетания:
     * - главное блюдо + напиток;
     * - суп + главное блюдо + напиток;
     * - суп + салат + напиток;
     * - главное блюдо + салат + напиток;
     * - суп + главное блюдо + салат + напиток.
     *
     * Десерт можно добавить к любому допустимому сочетанию.
     */
    if (hasMain || (hasSoup && hasSalad)) {
        return "";
    }

    /* Защитная проверка на случай изменения правил. */
    return "Выберите главное блюдо/салат/стартер";
}

/* =========================================
   СОЗДАНИЕ УВЕДОМЛЕНИЯ
   ========================================= */

function showOrderNotification(message) {
    /* Удаляем предыдущее уведомление, если оно есть. */
    const previous = document.querySelector(
        ".order-notification-overlay"
    );

    if (previous) {
        previous.remove();
    }

    /* Затемнённый фон. */
    const overlay = document.createElement("div");
    overlay.className = "order-notification-overlay";

    /* Окно уведомления. */
    const notification = document.createElement("div");
    notification.className = "order-notification";

    notification.setAttribute("role", "alertdialog");
    notification.setAttribute("aria-modal", "true");
    notification.setAttribute(
        "aria-label",
        "Проверка состава заказа"
    );

    /* Текст ошибки. */
    const text = document.createElement("p");
    text.textContent = message;

    /* Кнопка закрытия. */
    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.textContent = "Окей";

    closeButton.addEventListener("click", () => {
        overlay.remove();
    });

    notification.append(text, closeButton);
    overlay.append(notification);

    document.body.append(overlay);

    /* Переносим фокус на кнопку. */
    closeButton.focus();
}

/* =========================================
   ПРОВЕРКА ПЕРЕД ОТПРАВКОЙ ФОРМЫ
   ========================================= */

orderForm.addEventListener("submit", (event) => {
    /* Сначала отменяем стандартную отправку браузером. */
    event.preventDefault();

    /* Сначала проверяем состав блюд. */
    const validationMessage = getOrderValidationMessage();

    if (validationMessage) {
        showOrderNotification(validationMessage);
        return;
    }

    /*
     * Если состав подходит, запускаем встроенную
     * проверку полей: required, email, min, max, step.
     */
    if (!orderForm.reportValidity()) {
        return;
    }

    /*
     * Все проверки пройдены.
     * Отправляем форму методом POST на httpbin.org.
     *
     * Вызов submit() не запускает этот обработчик повторно.
     */
    orderForm.submit();
});
