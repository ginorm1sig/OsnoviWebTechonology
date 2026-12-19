
"use strict";

const API_BASE_URL = (
    window.location.hostname === "localhost" &&
    window.location.port === "3000"
        ? window.location.origin
        : "https://web-basics-api-gagashaggy.msk1.amvera.tech"
);

const API_KEY = "a8e0f808-d6f4-31e8-85be-67cbfe8be11a";

const API_DISHES_PATH = "/labs/api/dishes/default";

let dishes = [];

async function loadDishes() {
    const url = new URL(API_DISHES_PATH, API_BASE_URL);

    url.searchParams.set("api_key", API_KEY);

    const response = await fetch(url.toString(), {
        method: "GET",
        headers: {
            Accept: "application/json"
        }
    });

    if (!response.ok) {
        throw new Error(
            `Ошибка API: HTTP ${response.status}`
        );
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
        throw new Error(
            "API вернул неверный формат данных"
        );
    }

    
    dishes = data
        .filter((dish) => (
            dish &&
            typeof dish.keyword === "string" &&
            typeof dish.name === "string" &&
            typeof dish.category === "string" &&
            typeof dish.kind === "string" &&
            typeof dish.count === "string" &&
            typeof dish.image === "string" &&
            typeof dish.price === "number" &&
            Number.isFinite(dish.price)
        ))
        .map((dish) => ({
            ...dish,

            category: dish.category === "main-course"
                ? "main"
                : dish.category
        }));

    return dishes;

}
