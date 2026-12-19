
"use strict";
const localDishImages = {
    1: "gazpacho.jpg",
    2: "mushroom_soup.jpg",
    3: "norwegian_soup.jpg",
    4: "ramen.jpg",
    5: "tomyum.jpg",
    6: "chicken.jpg",

    7: "friedpotatoeswithmushrooms1.jpg",
    8: "lasagna.jpg",
    9: "chickencutletsandmashedpotatoes.jpg",
    10: "fishrice.jpg",
    11: "pizza.jpg",
    12: "shrimppasta.jpg",

    13: "saladwithegg.jpg",
    14: "caesar.jpg",
    15: "caprese.jpg",
    16: "tunasalad.jpg",
    17: "frenchfries1.jpg",
    18: "frenchfries2.jpg",

    19: "orangejuice.jpg",
    20: "applejuice.jpg",
    21: "carrotjuice.jpg",
    22: "cappuccino.jpg",
    23: "greentea.jpg",
    24: "tea.jpg",

    25: "baklava.jpg",
    26: "checheesecake.jpg",
    27: "chocolatecheesecake.jpg",
    28: "chocolatecake.jpg",
    29: "donuts2.jpg",
    30: "donuts.jpg"
};

function getApiImageUrl(imagePath) {
    if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
    }

    const safePath = imagePath.replace(/^\/+/, "");

    return new URL(
        safePath,
        `${API_BASE_URL.replace(/\/$/, "")}/`
    ).toString();
}

function createDishCard(dish) {
    const card = document.createElement("article");

    card.classList.add("bludo");
    card.dataset.dish = dish.keyword;
    card.dataset.kind = dish.kind;

    const image = document.createElement("img");

    const apiImageUrl = getApiImageUrl(dish.image);
    const localName = localDishImages[dish.id];

    image.src = localName
        ? `images/${localName}`
        : apiImageUrl;

    image.alt = dish.name;
    image.loading = "lazy";

    // Если локальной фотографии нет, пробуем API.
    image.addEventListener("error", () => {
        if (
            localName &&
            image.dataset.apiFallback !== "used"
        ) {
            image.dataset.apiFallback = "used";
            image.src = apiImageUrl;
        } else {
            image.hidden = true;
        }
    });

    const price = document.createElement("p");

    price.classList.add("price");
    price.textContent = `${dish.price} ₽`;

    const name = document.createElement("p");

    name.classList.add("dish-name");
    name.textContent = dish.name;

    const weight = document.createElement("p");

    weight.classList.add("weight");
    weight.textContent = dish.count;

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = "Добавить";

    button.setAttribute(
        "aria-label",
        `Добавить блюдо «${dish.name}» в заказ`
    );

    card.append(
        image,
        price,
        name,
        weight,
        button
    );

    return card;
}

function renderDishes(items) {
    document
        .querySelectorAll("[data-menu-category]")
        .forEach((category) => {
            category.replaceChildren();
        });

    const sortedDishes = [...items].sort((a, b) => {
        return a.name.localeCompare(b.name, "ru");
    });

    sortedDishes.forEach((dish) => {
        const category = document.querySelector(
            `[data-menu-category="${dish.category}"]`
        );

        if (!category) {
            return;
        }

        const card = createDishCard(dish);

        const section = category.closest(
            "[data-category-section]"
        );

        const activeFilter = section?.querySelector(
            ".filters button.active[data-kind]"
        );

        card.hidden = Boolean(
            activeFilter &&
            activeFilter.dataset.kind !== dish.kind
        );

        category.append(card);
    });
}

function showMenuLoadError(error) {
    console.error(
        "Не удалось загрузить блюда:",
        error
    );

    document
        .querySelectorAll("[data-menu-category]")
        .forEach((category) => {
            const message = document.createElement("p");

            message.textContent =
                "Не удалось загрузить меню. Проверьте соединение и обновите страницу.";

            category.replaceChildren(message);
        });
}

// Загружаем блюда и выводим их на страницу.
loadDishes()
    .then(renderDishes)
    .catch(showMenuLoadError);
