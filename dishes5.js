"use strict";


/* Адрес сервера Московского Политеха */

const API_BASE_URL =
    "https://web-basics-api-gagashaggy.msk1.amvera.tech";


/* Персональный API-ключ */

const API_KEY =
    "a8e0f808-d6f4-31e8-85be-67cbfe8be11a";


/* Пути API */

const API_DISHES_PATH = "/labs/api/dishes/default";

const API_ORDERS_PATH = "/labs/api/orders";


/* Массив блюд, получаемых с сервера */

let dishes = [];


/* Категории блюд */

const categories = [
    {
        id: "soup",
        name: "Суп",
        field: "soup_id",
        emptyText: "Не выбран"
    },
    {
        id: "main",
        name: "Главное блюдо",
        field: "main_course_id",
        emptyText: "Не выбрано"
    },
    {
        id: "salad",
        name: "Салат или стартер",
        field: "salad_id",
        emptyText: "Не выбран"
    },
    {
        id: "drink",
        name: "Напиток",
        field: "drink_id",
        emptyText: "Не выбран"
    },
    {
        id: "dessert",
        name: "Десерт",
        field: "dessert_id",
        emptyText: "Не выбран"
    }
];


/* Пять доступных комбо */

const combos = [

    ["soup", "main", "salad", "drink"],

    ["soup", "main", "drink"],

    ["soup", "salad", "drink"],

    ["main", "salad", "drink"],

    ["main", "drink"]

];


/* Формирование URL с API-ключом */

function getApiUrl(path) {

    const url = new URL(path, API_BASE_URL);

    url.searchParams.set("api_key", API_KEY);

    return url.toString();
}


/* Универсальная функция обращения к API */

async function apiRequest(path, options = {}) {

    const url = getApiUrl(path);

    const response = await fetch(url, {

        ...options,

        headers: {
            Accept: "application/json",
            ...options.headers
        }

    });

    let data;

    try {

        data = await response.json();

    } catch (error) {

        throw new Error(
            `Некорректный ответ сервера. HTTP ${response.status}`
        );

    }


    /* Обработка ошибок API */

    if (!response.ok || data?.error) {

        let message = `Ошибка API: HTTP ${response.status}`;

        if (data?.error) {

            message = typeof data.error === "string"

                ? data.error

                : JSON.stringify(data.error);

        }

        throw new Error(message);

    }

    return data;
}


/* Преобразование категорий API */

function normalizeCategory(category) {

    const aliases = {

        "main-course": "main",

        "main_course": "main",

        "main_dish": "main",

        "salad-or-starter": "salad",

        "salad_or_starter": "salad",

        "starter": "salad"

    };

    return aliases[category] || category;
}


/* Загрузка блюд с сервера */

async function loadDishes() {

    const data = await apiRequest(
        API_DISHES_PATH,
        {
            method: "GET"
        }
    );

    if (!Array.isArray(data)) {

        throw new Error(
            "API вернул неверный формат данных"
        );

    }


    /* Проверяем и преобразуем полученные данные */

    dishes = data

        .filter(dish => dish !== null &&
            typeof dish === "object")

        .map(dish => ({

            ...dish,

            id: Number(dish.id),

            price: Number(dish.price),

            category: normalizeCategory(
                dish.category
            )

        }))

        .filter(dish => (

            Number.isInteger(dish.id) &&

            dish.id > 0 &&

            Number.isFinite(dish.price) &&

            dish.price >= 0 &&

            typeof dish.keyword === "string" &&

            typeof dish.name === "string" &&

            typeof dish.category === "string" &&

            typeof dish.kind === "string" &&

            typeof dish.count === "string" &&

            typeof dish.image === "string" &&

            categories.some(category => {

                return category.id === dish.category;

            })

        ));

    return dishes;
}


/* Получение URL изображения с сервера */

function getApiImageUrl(imagePath) {

    if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
    }

    return new URL(
        imagePath.replace(/^\/+/, ""),
        API_BASE_URL + "/"
    ).toString();
}


/* Создание заказа на сервере */

async function createOrder(orderData) {

    const result = await apiRequest(

        API_ORDERS_PATH,

        {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify(orderData)

        }

    );

    if (!result ||
        typeof result !== "object" ||
        Array.isArray(result) ||
        result.id == null) {

        throw new Error(
            "Сервер не подтвердил создание заказа"
        );

    }

    return result;
}