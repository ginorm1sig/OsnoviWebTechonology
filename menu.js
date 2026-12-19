const menuCategories = document.querySelectorAll("[data-menu-category]");

const sortedDishes = [...dishes].sort((a, b) => {
    return a.name.localeCompare(b.name, "ru");
});

sortedDishes.forEach((dish) => {
    const category = document.querySelector(
        `[data-menu-category="${dish.category}"]`
    );

    if (!category) {
        return;
    }

    const card = document.createElement("div");
    card.classList.add("bludo");

    card.dataset.dish = dish.keyword;

    const image = document.createElement("img");
    image.src = dish.image;
    image.alt = dish.name;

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

    card.append(image, price, name, weight, button);
    category.append(card);
});