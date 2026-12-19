"use strict";

const dialog = document.querySelector("#order-dialog");
const form = document.querySelector("#history-form");
const editor = document.querySelector("#edit-fields");
const details = document.querySelector("#order-details");
const question = document.querySelector("#delete-question");
const confirmButton = document.querySelector("#dialog-confirm");
const cancelButton = document.querySelector("#dialog-cancel");
const closeButton = dialog.querySelector(".dialog-close");
const errorText = document.querySelector("#dialog-error");

let orders = [];
let currentOrder = null;
let currentAction = "";
let busy = false;

function showStatus(message, error = false) {
    const status = document.querySelector("#status");
    status.textContent = message;
    status.hidden = !message;
    status.classList.toggle("error", error);
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);

    return date.toLocaleString("ru-RU", {
        timeZone: "Europe/Moscow",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function deliveryText(order) {
    if (order.delivery_type === "by_time") {
        return String(order.delivery_time || "").slice(0, 5) || "Время не указано";
    }
    return "Как можно скорее (с 7:00 до 23:00)";
}

function orderComposition(order) {
    const names = [];
    let sum = 0;
    let allPricesKnown = true;

    for (const category of categories) {
        const id = Number(order[category.field]);
        if (!(id > 0)) continue;

        const dish = dishes.find(item => item.id === id);

        if (dish) {
            names.push(dish.name);
            sum += dish.price;
        } else {
            names.push("Блюдо № " + id + " (отсутствует в меню)");
            allPricesKnown = false;
        }
    }

    return {
        names: names.join(", ") || "—",
        price: allPricesKnown ? sum.toLocaleString("ru-RU") + " ₽" : "Цена недоступна"
    };
}

function renderOrders() {
    const tbody = document.querySelector("#orders-body");
    tbody.replaceChildren();

    document.querySelector("#orders-table").hidden = orders.length === 0;
    document.querySelector("#empty-orders").hidden = orders.length !== 0;

    orders.forEach((order, index) => {
        const row = tbody.insertRow();
        const items = orderComposition(order);

        const values = [
            index + 1,
            formatDate(order.created_at),
            items.names,
            items.price,
            deliveryText(order)
        ];

        for (const value of values) {
            row.insertCell().textContent = value;
        }

        const actions = row.insertCell();

        for (const [action, label] of [
            ["view", "Подробнее"],
            ["edit", "Редактирование"],
            ["delete", "Удаление"]
        ]) {
            const button = makeElement("button", "history-action", label);
            button.type = "button";
            button.dataset.action = action;
            button.addEventListener("click", () => openDialog(order, action));
            actions.append(button);
        }
    });
}

async function loadOrders() {
    const retry = document.querySelector("#retry");
    retry.hidden = true;
    showStatus("Загрузка заказов...");

    try {
        const data = await apiRequest(API_ORDERS_PATH);
        if (!Array.isArray(data)) throw new Error("Неверный формат списка заказов.");

        // Названия и цены берём из того же каталога, что и при оформлении.
        if (data.length) await loadDishes();

        orders = data.sort((a, b) =>
            Date.parse(b.created_at) - Date.parse(a.created_at) || b.id - a.id
        );

        renderOrders();
        showStatus("");
    } catch (error) {
        retry.hidden = false;
        showStatus("Не удалось загрузить историю заказов. " + error.message, true);
    }
}

function renderDetails(order) {
    const items = orderComposition(order);

    const info = {
        "Дата оформления": formatDate(order.created_at),
        "Дата изменения": formatDate(order.updated_at),
        "Состав заказа": items.names,
        "Стоимость": items.price,
        "Имя": order.full_name,
        "Email": order.email,
        "Телефон": order.phone,
        "Адрес доставки": order.delivery_address,
        "Время доставки": deliveryText(order),
        "Подписка": Number(order.subscribe) === 1 ? "Да" : "Нет",
        "Комментарий": order.comment || "—"
    };

    details.replaceChildren();

    for (const [label, value] of Object.entries(info)) {
        details.append(
            makeElement("dt", "", label),
            makeElement("dd", "", value ?? "—")
        );
    }
}

function updateEditTime() {
    const byTime = form.elements.delivery_type.value === "by_time";
    form.elements.delivery_time.disabled = !byTime;
    form.elements.delivery_time.required = byTime;
    document.querySelector("#edit-time-row").hidden = !byTime;
}

function openDialog(order, action) {
    currentOrder = order;
    currentAction = action;
    errorText.textContent = "";

    const titles = {
        view: "Заказ № ",
        edit: "Редактирование заказа № ",
        delete: "Удаление заказа № "
    };

    document.querySelector("#dialog-title").textContent = titles[action] + order.id;

    details.hidden = action !== "view";
    editor.hidden = action !== "edit";
    editor.disabled = action !== "edit";
    question.hidden = action !== "delete";
    cancelButton.hidden = action === "view";

    if (action === "view") {
        renderDetails(order);
        confirmButton.textContent = "Ок";
    } else if (action === "edit") {
        for (const field of editor.elements) {
            field.value = order[field.name] ?? "";
        }
        form.elements.delivery_time.value = String(order.delivery_time || "").slice(0, 5);
        updateEditTime();
        confirmButton.textContent = "Сохранить";
    } else {
        question.textContent = "Вы действительно хотите удалить заказ № " + order.id + "?";
        confirmButton.textContent = "Да";
    }

    dialog.showModal();
}

function setBusy(value) {
    busy = value;
    confirmButton.disabled = value;
    cancelButton.disabled = value;
    closeButton.disabled = value;
    editor.disabled = value || currentAction !== "edit";
}

form.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;

    if (currentAction === "view") {
        dialog.close();
        return;
    }

    errorText.textContent = "";
    const path = API_ORDERS_PATH + "/" + currentOrder.id;

    try {
        if (currentAction === "edit") {
            // FormData собирается до отключения полей.
            const changes = readCustomerFields(form);
            setBusy(true);

            const updated = await apiRequest(path, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(changes)
            });

            Object.assign(currentOrder, changes, updated);
            if (currentOrder.delivery_type === "now") currentOrder.delivery_time = null;

            showStatus("Заказ № " + currentOrder.id + " успешно изменён.");
        } else {
            setBusy(true);
            await apiRequest(path, { method: "DELETE" });

            orders = orders.filter(order => order.id !== currentOrder.id);
            showStatus("Заказ № " + currentOrder.id + " успешно удалён.");
        }

        renderOrders();
        dialog.close();
    } catch (error) {
        errorText.textContent = "Не удалось выполнить операцию. " + error.message;
    } finally {
        setBusy(false);
    }
});

form.elements.delivery_type.addEventListener("change", updateEditTime);
closeButton.addEventListener("click", () => dialog.close());
cancelButton.addEventListener("click", () => dialog.close());

dialog.addEventListener("cancel", event => {
    if (busy) event.preventDefault();
});

document.querySelector("#retry").addEventListener("click", loadOrders);
loadOrders();