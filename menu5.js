"use strict";


/* Создание изображения блюда */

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

function createDishImage(dish, lazy = true) {

    const image = document.createElement("img");

    image.alt = dish.name;

    image.loading = lazy ? "lazy" : "eager";

    image.addEventListener("error", () => {

        const localName = localDishImages[dish.id];

        if (localName && !image.dataset.fallback) {

            image.dataset.fallback = "true";

            image.src = `images/${localName}`;

        } else {

            image.alt = `${dish.name} — фото недоступно`;

        }
    });

    image.src = getApiImageUrl(dish.image);

    return image;
}


/* Создание карточки блюда */

function createDishCard(dish, buttonText = "Добавить") {

    const card = document.createElement("article");

    card.classList.add("bludo");


    /* Сохраняем информацию в data-атрибутах */

    card.dataset.dish = String(dish.id);

    card.dataset.kind = dish.kind;

    card.dataset.category = dish.category;


    /* Изображение */

    const image = createDishImage(dish);


    /* Цена */

    const price = document.createElement("p");

    price.classList.add("price");

    price.textContent = `${dish.price} ₽`;


    /* Название блюда */

    const name = document.createElement("p");

    name.classList.add("dish-name");

    name.textContent = dish.name;


    /* Размер порции */

    const weight = document.createElement("p");

    weight.classList.add("weight");

    weight.textContent = dish.count;


    /* Кнопка добавления или удаления */

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = buttonText;

    button.setAttribute(

        "aria-label",

        `${buttonText}: ${dish.name}`

    );


    /* Собираем карточку */

    card.append(

        image,

        price,

        name,

        weight,

        button

    );

    return card;
}


/* Отображение блюд на странице «Собрать ланч» */

function renderDishes(items) {

    document

        .querySelectorAll("[data-menu-category]")

        .forEach(container => {

            container.replaceChildren();

        });


    /* Сортируем блюда по названию */

    const sortedDishes = [...items].sort((a, b) => {

        return a.name.localeCompare(b.name, "ru");

    });


    /* Распределяем блюда по категориям */

    sortedDishes.forEach(dish => {

        const container = document.querySelector(

            `[data-menu-category="${dish.category}"]`

        );

        if (!container) {

            return;

        }


        const card = createDishCard(dish);


        /* Учитываем активный фильтр */

        const section = container.closest(

            "[data-category-section]"

        );

        const activeFilter = section?.querySelector(

            ".filters button.active[data-kind]"

        );

        card.hidden = Boolean(

            activeFilter &&

            activeFilter.dataset.kind !== dish.kind

        );


        /* Добавляем карточку в нужную категорию */

        container.append(card);

    });
}


/* Получение блюда для иллюстрации комбо */

function getComboExample(categoryId) {

    const exampleKeywords = {

        soup: "gazpacho",

        main: "lasagna",

        salad: "saladwithegg",

        drink: "orangejuice",

        dessert: "checheesecake"

    };


    /* Ищем нужное блюдо среди полученных с API */

    const example = dishes.find(dish => {

        return dish.category === categoryId &&

            dish.keyword === exampleKeywords[categoryId];

    });


    /* Если нужное блюдо отсутствует,
       используем первое блюдо категории */

    return example || dishes.find(dish => {

        return dish.category === categoryId;

    });
}


/* Отображение доступных комбо */

function renderCombos() {

    const container = document.querySelector(
        "#combo-grid"
    );

    if (!container) {

        return;

    }

    container.replaceChildren();


    /* Создаём пять карточек комбо */

    combos.forEach((combo, index) => {

        const card = document.createElement("article");

        card.className = "combo-card";


        /* Название комбо */

        const title = document.createElement("h3");

        title.textContent = `Комбо № ${index + 1}`;


        /* Список категорий комбо */

        const items = document.createElement("div");

        items.className = "combo-items";


        combo.forEach(categoryId => {

            const category = categories.find(item => {

                return item.id === categoryId;

            });

            const dish = getComboExample(categoryId);


            /* Создаём отдельный элемент комбо */

            const item = document.createElement("div");

            item.className = "combo-item";


            /* Картинка также загружается с API */

            if (dish) {

                const image = createDishImage(dish, false);

                image.alt = category.name;

                item.append(image);

            }


            /* Название категории */

            const name = document.createElement("span");

            name.textContent = categoryId === "salad"

                ? "Салат / стартер"

                : category.name;

            item.append(name);

            items.append(item);

        });

        card.append(title, items);

        container.append(card);

    });


    /* Добавляем информацию о десерте */

    renderDessertCombo();
}


/* Отображение блока десерта */

function renderDessertCombo() {

    const container = document.querySelector(
        "#combo-dessert"
    );

    if (!container) {

        return;

    }

    container.replaceChildren();

    const dessert = getComboExample("dessert");


    /* Загружаем изображение десерта с API */

    if (dessert) {

        const image = createDishImage(dessert, false);

        image.alt = "Десерт";

        container.append(image);

    }


    /* Текст блока десерта */

    const textBlock = document.createElement("div");

    textBlock.className = "combo-dessert-text";

    const caption = document.createElement("p");

    caption.className = "combo-dessert-caption";

    caption.textContent = "Десерт";

    const description = document.createElement("p");

    description.className = "combo-dessert-description";

    description.textContent =
        "Десерт можно добавить к любому из пяти комбо.";

    textBlock.append(caption, description);

    container.append(textBlock);

    container.hidden = false;
}


/* Выделение ранее выбранных блюд */

function updateSelectedCards() {

    const cards = document.querySelectorAll(

        "[data-menu-category] [data-dish]"

    );

    cards.forEach(card => {

        const dishId = Number(card.dataset.dish);

        const category = card.dataset.category;

        const selected =

            selectedDishes[category]?.id === dishId;


        /* Выделяем карточку */

        card.classList.toggle(
            "selected",
            selected
        );


        /* Обновляем кнопку */

        const button = card.querySelector("button");

        button.textContent = selected

            ? "Добавлено"

            : "Добавить";

        button.setAttribute(

            "aria-pressed",

            String(selected)

        );

        const name = card.querySelector(".dish-name");

        button.setAttribute(

            "aria-label",

            `${button.textContent}: ${name.textContent}`

        );

    });
}


/* Отображение выбранных блюд
   на странице оформления заказа */

function renderCheckoutCards() {

    const container = document.querySelector(
        "#cart-cards"
    );

    const emptyMessage = document.querySelector(
        "#cart-empty"
    );

    if (!container) {

        return;

    }

    container.replaceChildren();


    /* Если заказ пустой, показываем сообщение */

    emptyMessage.hidden =

        Object.keys(selectedDishes).length !== 0;


    /* Создаём карточки выбранных блюд */

    categories.forEach(category => {

        const dish = selectedDishes[category.id];

        if (!dish) {

            return;

        }

        const card = createDishCard(

            dish,

            "Удалить"

        );

        card.querySelector("button").disabled = isSubmitting;

        container.append(card);

    });
}