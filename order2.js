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

        orderList.innerHTML = "";
        totalPrice.textContent = "0";

        return;
    }

    orderEmpty.hidden = true;
    orderList.hidden = false;
    orderTotal.hidden = false;

    orderList.innerHTML = "";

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

function calculateTotal() {

    let total = 0;

    Object.values(selectedDishes).forEach((dish) => {
        total += dish.price;
    });

    totalPrice.textContent = String(total);
}

orderForm.addEventListener("reset", () => {

    Object.keys(selectedDishes).forEach((categoryId) => {
        delete selectedDishes[categoryId];
    });

    updateOrder();

    document.querySelectorAll(".filter-btn.active").forEach((button) => {
        button.classList.remove("active");
    });

    document.querySelectorAll("[data-menu-category] [data-dish]").forEach((card) => {
        card.hidden = false;
    });
});