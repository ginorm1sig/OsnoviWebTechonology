const selectedDishes = {};

const menu = document.querySelector("main");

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
        id: "drink",
        name: "Напиток",
        emptyText: "Напиток не выбран"
    }
];

menu.addEventListener("click", (event) => {
    const card = event.target.closest("[data-dish]");

    if (!card) {
        return;
    }

    const keyword = card.dataset.dish;

    const dish = dishes.find((item) => {
        return item.keyword === keyword;
    });

    if (!dish) {
        return;
    }

    selectedDishes[dish.category] = dish;

    updateOrder();
});


function updateOrder() {
    const selected = Object.values(selectedDishes);

    if (selected.length === 0) {
        orderEmpty.hidden = false;
        orderList.hidden = true;
        orderTotal.hidden = true;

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

        const dish = selectedDishes[category.id];

        block.append(title);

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

    totalPrice.textContent = total;
}