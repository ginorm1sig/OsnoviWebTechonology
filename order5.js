"use strict";


/* Название ключа в localStorage */

const STORAGE_KEY = "foodConstructOrder";


/* Объект выбранных блюд */

let selectedDishes = {};


/* Состояние приложения */

let isLoaded = false;

let isSubmitting = false;


/* Определяем текущую страницу */

const currentPage = document.body.dataset.page;

function saveOrder(order = selectedDishes) {

    /* Получаем только идентификаторы блюд */

    const ids = Object.values(order).map(dish => {

        return dish.id;

    });


    /* Если заказ пустой, удаляем ключ */

    if (ids.length === 0) {

        localStorage.removeItem(STORAGE_KEY);

        return;

    }


    /* Преобразуем массив идентификаторов в JSON */

    const json = JSON.stringify(ids);


    /* Сохраняем в localStorage */

    localStorage.setItem(

        STORAGE_KEY,

        json

    );
}


/* =========================================
   ВОССТАНОВЛЕНИЕ ЗАКАЗА ИЗ LOCALSTORAGE
   ========================================= */

function restoreOrder() {

    selectedDishes = {};


    /* Получаем сохранённые данные */

    const savedOrder = localStorage.getItem(

        STORAGE_KEY

    );

    if (!savedOrder) {

        return;

    }


    /* Преобразуем JSON в массив */

    let ids;

    try {

        ids = JSON.parse(savedOrder);

    } catch (error) {

        console.warn(

            "Некорректные данные заказа в localStorage"

        );

        return;

    }

    if (!Array.isArray(ids)) {

        return;

    }


    /* Находим блюда, полученные с API,
       по сохранённым идентификаторам */

    ids.forEach(id => {

        if (!Number.isInteger(id)) {

            return;

        }

        const dish = dishes.find(item => {

            return item.id === id;

        });

        if (dish) {

            selectedDishes[dish.category] = dish;

        }

    });
}


/* =========================================
   ИЗМЕНЕНИЕ ЗАКАЗА
   ========================================= */

function changeOrder(newOrder) {

    try {


        /* Сначала сохраняем изменения */

        saveOrder(newOrder);


        /* Затем обновляем текущий заказ */

        selectedDishes = newOrder;


        /* Обновляем интерфейс */

        updateOrder();

    } catch (error) {

        showOrderNotification(

            "Не удалось сохранить заказ: " +

            error.message

        );

    }
}


/* =========================================
   РАСЧЁТ ИТОГОВОЙ СТОИМОСТИ
   ========================================= */

function calculateTotal() {

    let total = 0;

    Object.values(selectedDishes).forEach(dish => {

        total += dish.price;

    });

    return total;
}


/* =========================================
   ПРОВЕРКА СОСТАВА КОМБО
   ========================================= */

function isValidCombo() {


    /* Десерт не участвует в обязательном составе */

    const selectedCategories = Object.keys(

        selectedDishes

    ).filter(category => {

        return category !== "dessert";

    });


    /* Сравниваем заказ со всеми пятью комбо */

    return combos.some(combo => {

        return (

            combo.length === selectedCategories.length &&

            combo.every(category => {

                return selectedCategories.includes(

                    category

                );

            })

        );

    });
}


/* =========================================
   СООБЩЕНИЕ О НЕДОСТАЮЩИХ БЛЮДАХ
   ========================================= */

function getOrderValidationMessage() {

    const hasSoup = Boolean(selectedDishes.soup);

    const hasMain = Boolean(selectedDishes.main);

    const hasSalad = Boolean(selectedDishes.salad);

    const hasDrink = Boolean(selectedDishes.drink);


    /* Если комбо правильное, возвращаем пустую строку */

    if (isValidCombo()) {

        return "";

    }


    /* Ничего не выбрано */

    if (Object.keys(selectedDishes).length === 0) {

        return "Ничего не выбрано. Выберите блюда для заказа";

    }


    /* Нет основных блюд */

    if (!hasMain && !hasSoup && !hasSalad) {

        return "Выберите главное блюдо";

    }


    /* Выбран только суп из основных блюд */

    if (hasSoup && !hasMain && !hasSalad) {

        return "Выберите главное блюдо/салат/стартер";

    }


    /* Выбран только салат из основных блюд */

    if (hasSalad && !hasSoup && !hasMain) {

        return "Выберите суп или главное блюдо";

    }


    /* Отсутствует напиток */

    if (!hasDrink) {

        return "Выберите напиток";

    }


    return "Состав заказа не соответствует доступным комбо";
}


/* =========================================
   ОБНОВЛЕНИЕ ПАНЕЛИ ОФОРМЛЕНИЯ
   ========================================= */

function updateCheckoutPanel() {

    const panel = document.querySelector(

        "#checkout-panel"

    );

    if (!panel) {

        return;

    }


    const total = document.querySelector(

        "#panel-total"

    );

    const link = document.querySelector(

        "#checkout-link"

    );

    const message = document.querySelector(

        "#combo-message"

    );


    /* Скрываем панель, если ничего не выбрано */

    panel.hidden =

        Object.keys(selectedDishes).length === 0;


    /* Пересчитываем итоговую стоимость */

    total.textContent = String(

        calculateTotal()

    );


    /* Проверяем состав заказа */

    const valid = isValidCombo();


    /* Обновляем сообщение */

    message.textContent = valid

        ? "Комбо собрано. Можно оформить заказ."

        : getOrderValidationMessage();


    /* Управляем доступностью ссылки */

    if (valid) {

        link.href = "checkout.html";

        link.setAttribute(

            "aria-disabled",

            "false"

        );

        link.removeAttribute("tabindex");

    } else {


        /* Удаляем href, чтобы переход был невозможен */

        link.removeAttribute("href");

        link.setAttribute(

            "aria-disabled",

            "true"

        );

        link.setAttribute(

            "tabindex",

            "-1"

        );

    }
}


/* =========================================
   ВЫБОР БЛЮД
   ========================================= */

function setupDishSelection() {

    const menu = document.querySelector("main");

    menu.addEventListener("click", event => {


        /* Проверяем, загружены ли блюда */

        if (!isLoaded) {

            return;

        }


        /* Находим карточку, по которой нажал пользователь */

        const card = event.target.closest(

            "[data-menu-category] [data-dish]"

        );

        if (!card || !menu.contains(card)) {

            return;

        }


        /* Получаем идентификатор блюда */

        const id = Number(card.dataset.dish);


        /* Находим объект блюда */

        const dish = dishes.find(item => {

            return item.id === id;

        });

        if (!dish) {

            return;

        }


        /* В каждой категории может быть одно блюдо.

           При выборе другого блюда той же категории
           предыдущее автоматически заменяется. */

        const newOrder = {

            ...selectedDishes,

            [dish.category]: dish

        };


        /* Сохраняем новый состав заказа */

        changeOrder(newOrder);

    });


    /* Дополнительная проверка ссылки */

    const checkoutLink = document.querySelector(

        "#checkout-link"

    );

    checkoutLink.addEventListener("click", event => {

        if (!isValidCombo()) {

            event.preventDefault();

        }

    });
}


/* =========================================
   ОТОБРАЖЕНИЕ СОСТАВА ЗАКАЗА В ФОРМЕ
   ========================================= */

function renderOrderSummary() {

    const orderList = document.querySelector(

        "#order-list"

    );

    const totalPrice = document.querySelector(

        "#total-price"

    );

    if (!orderList) {

        return;

    }


    /* Удаляем предыдущие элементы */

    orderList.replaceChildren();


    /* Выводим все категории */

    categories.forEach(category => {

        const block = document.createElement("div");

        block.className = "order-category";


        /* Заголовок категории */

        const title = document.createElement("h4");

        title.textContent = category.name;


        /* Выбранное блюдо */

        const dish = selectedDishes[category.id];

        const value = document.createElement("div");

        value.className = "order-value";


        if (dish) {


            /* Название блюда */

            const name = document.createElement("span");

            name.textContent = dish.name;


            /* Стоимость блюда */

            const price = document.createElement("span");

            price.className = "order-price";

            price.textContent = `${dish.price} ₽`;


            value.append(name, price);

        } else {


            /* Если блюдо отсутствует */

            value.classList.add("empty");

            value.textContent = category.emptyText;

        }

        block.append(title, value);

        orderList.append(block);

    });


    /* Обновляем общую стоимость заказа */

    totalPrice.textContent = String(

        calculateTotal()

    );
}


/* =========================================
   УДАЛЕНИЕ БЛЮДА ИЗ ЗАКАЗА
   ========================================= */

function setupDishRemoval() {

    const container = document.querySelector(

        "#cart-cards"

    );

    container.addEventListener("click", event => {

        if (!isLoaded || isSubmitting) {

            return;

        }


        /* Проверяем нажатие на кнопку */

        const button = event.target.closest("button");

        if (!button) {

            return;

        }


        /* Находим соответствующую карточку */

        const card = button.closest("[data-dish]");

        if (!card) {

            return;

        }


        /* Получаем категорию и ID блюда */

        const category = card.dataset.category;

        const dishId = Number(card.dataset.dish);


        /* Проверяем, есть ли это блюдо в заказе */

        if (selectedDishes[category]?.id !== dishId) {

            return;

        }


        /* Копируем текущий заказ */

        const newOrder = {

            ...selectedDishes

        };


        /* Удаляем блюдо */

        delete newOrder[category];


        /* Сохраняем изменения и обновляем интерфейс */

        changeOrder(newOrder);

    });
}


/* =========================================
   ОБНОВЛЕНИЕ ИНТЕРФЕЙСА
   ========================================= */

function updateOrder() {

    if (currentPage === "menu") {


        /* Выделяем выбранные блюда */

        updateSelectedCards();


        /* Обновляем sticky-панель */

        updateCheckoutPanel();

    }

    if (currentPage === "checkout") {


        /* Обновляем карточки выбранных блюд */

        renderCheckoutCards();


        /* Обновляем левую часть формы */

        renderOrderSummary();

    }
}


/* =========================================
   НАСТРОЙКА ВРЕМЕНИ ДОСТАВКИ
   ========================================= */

function updateDeliveryTime() {

    const exactTime = document.querySelector(

        "#exact-time"

    );

    const timeInput = document.querySelector(

        "#delivery-time"

    );

    if (!exactTime || !timeInput) {

        return;

    }


    /* Если выбрана доставка к указанному времени */

    const byTime = exactTime.checked;


    /* Делаем поле доступным и обязательным */

    timeInput.disabled = !byTime;

    timeInput.required = byTime;


    /* Если доставка как можно скорее,
       очищаем поле времени */

    if (!byTime) {

        timeInput.value = "";

    }
}


function setupDeliveryTime() {

    const form = document.querySelector(

        "#order-form"

    );

    form.addEventListener("change", event => {

        if (event.target.name === "delivery_type") {

            updateDeliveryTime();

        }

    });


    /* Обновляем поле после сброса формы */

    form.addEventListener("reset", () => {

        setTimeout(updateDeliveryTime, 0);

    });

    updateDeliveryTime();
}


/* =========================================
   ПРОВЕРКА ВРЕМЕНИ ДОСТАВКИ
   ========================================= */

function validateDeliveryTime(value) {


    /* Проверяем наличие времени и формат HH:MM */

    if (!value || !/^\d{2}:\d{2}$/.test(value)) {

        return false;

    }


    /* Разделяем часы и минуты */

    const [hours, minutes] = value

        .split(":")

        .map(Number);


    /* Проверяем корректность часов и минут */

    if (hours > 23 || minutes > 59) {

        return false;

    }


    /* Переводим время в минуты */

    const deliveryMinutes = hours * 60 + minutes;


    /* Допустимый диапазон доставки */

    const minTime = 7 * 60;

    const maxTime = 23 * 60;


    /* Получаем текущее московское время */

    const parts = new Intl.DateTimeFormat("en-GB", {

        timeZone: "Europe/Moscow",

        hour: "2-digit",

        minute: "2-digit",

        hourCycle: "h23"

    }).formatToParts(new Date());


    const currentHours = Number(

        parts.find(part => part.type === "hour").value

    );

    const currentMinutes = Number(

        parts.find(part => part.type === "minute").value

    );

    const nowMinutes =

        currentHours * 60 + currentMinutes;


    /* Доставка только с 07:00 до 23:00 */

    if (deliveryMinutes < minTime ||

        deliveryMinutes > maxTime) {

        return false;

    }


    /* Шаг времени составляет 5 минут */

    if (minutes % 5 !== 0) {

        return false;

    }


    /* Время доставки не должно быть раньше текущего */

    if (deliveryMinutes < nowMinutes) {

        return false;

    }

    return true;
}


/* =========================================
   МОДАЛЬНОЕ УВЕДОМЛЕНИЕ
   ========================================= */

function showOrderNotification(message) {


    /* Удаляем предыдущее уведомление */

    const previous = document.querySelector(

        ".order-notification-overlay"

    );

    previous?.remove();


    /* Запоминаем текущий активный элемент */

    const previousFocus = document.activeElement;


    /* Затемнение страницы */

    const overlay = document.createElement("div");

    overlay.className = "order-notification-overlay";


    /* Окно уведомления */

    const notification = document.createElement("div");

    notification.className = "order-notification";

    notification.setAttribute(

        "role",

        "alertdialog"

    );

    notification.setAttribute(

        "aria-modal",

        "true"

    );

    notification.setAttribute(

        "aria-label",

        "Уведомление о заказе"

    );

    notification.setAttribute(

        "aria-describedby",

        "notification-message"

    );


    /* Текст уведомления */

    const text = document.createElement("p");

    text.id = "notification-message";

    text.textContent = message;


    /* Кнопка закрытия */

    const closeButton = document.createElement("button");

    closeButton.type = "button";

    closeButton.textContent = "Окей";


    function closeNotification() {

        overlay.remove();

        if (previousFocus?.isConnected) {

            previousFocus.focus();

        }

    }


    closeButton.addEventListener(

        "click",

        closeNotification

    );


    /* Закрытие по Escape */

    overlay.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closeNotification();

        }

        if (event.key === "Tab") {

            event.preventDefault();

            closeButton.focus();

        }

    });


    /* Собираем модальное окно */

    notification.append(

        text,

        closeButton

    );

    overlay.append(notification);

    document.body.append(overlay);

    closeButton.focus();
}


/* =========================================
   ФОРМИРОВАНИЕ JSON ДЛЯ API
   ========================================= */

function buildOrderPayload(form) {


    /* Получаем данные HTML-формы */

    const formData = new FormData(form);


    /* Формируем объект с полями API */

    const order = {

        full_name: String(

            formData.get("full_name") || ""

        ).trim(),

        email: String(

            formData.get("email") || ""

        ).trim(),

        subscribe: formData.has("subscribe")

            ? 1

            : 0,

        phone: String(

            formData.get("phone") || ""

        ).trim(),

        delivery_address: String(

            formData.get("delivery_address") || ""

        ).trim(),

        delivery_type: formData.get(

            "delivery_type"

        ),

        comment: String(

            formData.get("comment") || ""

        ).trim()

    };


    /* Добавляем время доставки только при необходимости */

    if (order.delivery_type === "by_time") {

        order.delivery_time = formData.get(

            "delivery_time"

        );

    }


    /* Добавляем ID выбранных блюд */

    categories.forEach(category => {

        const dish = selectedDishes[category.id];

        if (dish) {

            order[category.field] = dish.id;

        }

    });

    return order;
}


/* =========================================
   ПРОВЕРКА ДАННЫХ ФОРМЫ
   ========================================= */

function validateOrderPayload(order) {


    /* Проверка обязательных текстовых полей */

    if (!order.full_name) {

        return "Укажите ваше имя";

    }

    if (!order.email) {

        return "Укажите email";

    }

    if (!order.phone) {

        return "Укажите телефон";

    }

    if (!order.delivery_address) {

        return "Укажите адрес доставки";

    }


    /* Проверяем допустимый тип доставки */

    if (order.delivery_type !== "now" &&

        order.delivery_type !== "by_time") {

        return "Выберите тип доставки";

    }


    /* Проверяем время доставки */

    if (order.delivery_type === "by_time") {

        if (!validateDeliveryTime(order.delivery_time)) {

            return (

                "Укажите корректное время доставки. " +

                "Доставка доступна с 07:00 до 23:00 " +

                "по московскому времени с шагом 5 минут. " +

                "Время не должно быть раньше текущего."

            );

        }

    }


    /* Если ошибок нет, возвращаем пустую строку */

    return "";
}


/* =========================================
   ОТПРАВКА ЗАКАЗА НА СЕРВЕР
   ========================================= */

function setupOrderSubmission() {

    const form = document.querySelector(

        "#order-form"

    );

    const submitButton = form.querySelector(

        'button[type="submit"]'

    );

    const resetButton = form.querySelector(

        'button[type="reset"]'

    );


    form.addEventListener("submit", async event => {


        /* Отменяем стандартную отправку HTML-формы */

        event.preventDefault();


        /* Не допускаем отправку до загрузки блюд
           и повторную отправку */

        if (!isLoaded || isSubmitting) {

            return;

        }


        /* Проверяем состав заказа */

        const comboError = getOrderValidationMessage();

        if (comboError) {

            showOrderNotification(comboError);

            return;

        }


        /* Проверяем стандартные HTML-ограничения */

        if (!form.reportValidity()) {

            return;

        }


        /* Создаём объект заказа */

        const orderData = buildOrderPayload(form);


        /* Дополнительная проверка данных */

        const validationError = validateOrderPayload(

            orderData

        );

        if (validationError) {

            showOrderNotification(validationError);

            return;

        }


        /* Запоминаем состояние сохранённого заказа */

        let submittedStorage;

        try {

            submittedStorage = localStorage.getItem(

                STORAGE_KEY

            );

        } catch (error) {

            showOrderNotification(

                "Не удалось прочитать сохранённый заказ"

            );

            return;

        }


        /* Блокируем повторную отправку */

        isSubmitting = true;

        submitButton.disabled = true;

        resetButton.disabled = true;

        submitButton.textContent = "Отправка...";


        /* Блокируем удаление блюд во время отправки */

        renderCheckoutCards();


        let result;


        /* Выполняем POST-запрос */

        try {

            result = await createOrder(orderData);

        } catch (error) {


            /* В случае ошибки заказ остаётся в localStorage */

            showOrderNotification(

                "Не удалось оформить заказ: " +

                error.message

            );


            /* Возвращаем интерфейс в рабочее состояние */

            isSubmitting = false;

            submitButton.disabled = false;

            resetButton.disabled = false;

            submitButton.textContent = "Отправить";

            updateOrder();

            return;

        }


        /* Сервер успешно создал заказ */

        let cleanupError = false;

        try {


            /* Удаляем только отправленный заказ.

               Если пользователь изменил заказ
               в другой вкладке, новый заказ сохраняется. */

            const currentStorage = localStorage.getItem(

                STORAGE_KEY

            );

            if (currentStorage === submittedStorage) {

                localStorage.removeItem(STORAGE_KEY);

            }


            /* Восстанавливаем актуальное состояние */

            restoreOrder();

        } catch (error) {

            cleanupError = true;

            selectedDishes = {};

        }


        /* Очищаем форму */

        form.reset();


        /* Возвращаем кнопки в исходное состояние */

        isSubmitting = false;

        submitButton.disabled = false;

        resetButton.disabled = false;

        submitButton.textContent = "Отправить";


        /* Обновляем интерфейс */

        updateDeliveryTime();

        updateOrder();


        /* Уведомляем об успешном оформлении */

        if (cleanupError) {

            showOrderNotification(

                `Заказ № ${result.id} успешно оформлен, ` +

                "но не удалось очистить localStorage. " +

                "Не отправляйте этот заказ повторно."

            );

        } else {

            showOrderNotification(

                `Заказ № ${result.id} успешно оформлен!`

            );

        }

    });
}


/* =========================================
   ИНИЦИАЛИЗАЦИЯ СТРАНИЦЫ «СОБРАТЬ ЛАНЧ»
   ========================================= */

function initMenuPage() {


    /* Отображаем блюда из API */

    renderDishes(dishes);


    /* Отображаем доступные комбо */

    renderCombos();


    /* Настраиваем выбор блюд */

    setupDishSelection();


    /* Восстанавливаем оформление выбранных блюд */

    updateOrder();
}


/* =========================================
   ИНИЦИАЛИЗАЦИЯ СТРАНИЦЫ ОФОРМЛЕНИЯ
   ========================================= */

function initCheckoutPage() {


    /* Настраиваем удаление блюд */

    setupDishRemoval();


    /* Настраиваем время доставки */

    setupDeliveryTime();


    /* Настраиваем отправку заказа */

    setupOrderSubmission();


    /* Отображаем текущий состав заказа */

    updateOrder();


    /* Разрешаем отправку формы */

    document.querySelector(

        '#order-form button[type="submit"]'

    ).disabled = false;
}


/* =========================================
   СИНХРОНИЗАЦИЯ МЕЖДУ ВКЛАДКАМИ
   ========================================= */

function syncOrder() {

    if (!isLoaded || isSubmitting) {

        return;

    }

    try {

        restoreOrder();

        updateOrder();

    } catch (error) {

        console.error(

            "Не удалось восстановить заказ:",

            error

        );

    }
}


window.addEventListener("storage", event => {

    if (event.key === STORAGE_KEY ||

        event.key === null) {

        syncOrder();

    }

});


/* Восстановление заказа при возврате назад в браузере */

window.addEventListener("pageshow", event => {

    if (event.persisted) {

        syncOrder();

    }

});


/* =========================================
   ЗАПУСК ПРИЛОЖЕНИЯ
   ========================================= */

async function init() {

    const status = document.querySelector("#status");

    try {


        /* Загружаем все стандартные блюда с API */

        await loadDishes();


        /* Восстанавливаем заказ из localStorage */

        restoreOrder();


        isLoaded = true;


        /* Проверяем, на какой странице находимся */

        if (currentPage === "menu") {

            initMenuPage();

        } else if (currentPage === "checkout") {

            initCheckoutPage();

        }


        /* Скрываем сообщение о загрузке */

        status.hidden = true;

    } catch (error) {

        isLoaded = false;


        /* Отображаем сообщение об ошибке */

        status.classList.add("error");

        status.textContent =

            "Не удалось загрузить данные: " +

            error.message;


        /* Блокируем отправку формы при ошибке */

        const submitButton = document.querySelector(

            '#order-form button[type="submit"]'

        );

        if (submitButton) {

            submitButton.disabled = true;

        }

        console.error(error);

    }
}


/* Запускаем приложение */

init();