const dishes = [
    {
        keyword: "gazpacho",
        name: "Гаспачо",
        price: 195,
        category: "soup",
        kind: "veg",
        count: "350 г",
        image: "images/gazpacho.jpg"
    },
    {
        keyword: "mushroom_soup",
        name: "Грибной суп-пюре",
        price: 185,
        category: "soup",
        kind: "veg",
        count: "330 г",
        image: "images/mushroom_soup.jpg"
    },
    {
        keyword: "norwegian_soup",
        name: "Норвежский суп",
        price: 270,
        category: "soup",
        kind: "fish",
        count: "330 г",
        image: "images/norwegian_soup.jpg"
    },
    {
        keyword: "ramen_soup",
        name: "Рамен",
        price: 375,
        category: "soup",
        kind: "meat",
        count: "425 г",
        image: "images/ramen.jpg"
    },
    {
        keyword: "tomyam_soup",
        name: "Том Ям с креветками",
        price: 650,
        category: "soup",
        kind: "fish",
        count: "500 г",
        image: "images/tomyum.jpg"
    },
    {
        keyword: "chicken_soup",
        name: "Куриный суп",
        price: 330,
        category: "soup",
        kind: "meat",
        count: "350 г",
        image: "images/chicken.jpg"
    },
    {
        keyword: "fried_potatoes_mushrooms",
        name: "Жареная картошка с грибами",
        price: 150,
        category: "main",
        kind: "veg",
        count: "250 г",
        image: "images/friedpotatoeswithmushrooms1.jpg"
    },
    {
        keyword: "lasagna",
        name: "Лазанья",
        price: 385,
        category: "main",
        kind: "meat",
        count: "310 г",
        image: "images/lasagna.jpg"
    },
    {
        keyword: "chicken_cutlets_mashed_potatoes",
        name: "Котлеты из курицы с картофельным пюре",
        price: 225,
        category: "main",
        kind: "meat",
        count: "280 г",
        image: "images/chickencutletsandmashedpotatoes.jpg"
    },
    {
        keyword: "fishrice",
        name: "Рыбная котлета с рисом и спаржей",
        price: 320,
        category: "main",
        kind: "fish",
        count: "270 г",
        image: "images/fishrice.jpg"
    },
    {
        keyword: "pizza",
        name: "Пицца Маргарита",
        price: 450,
        category: "main",
        kind: "meat",
        count: "470 г",
        image: "images/pizza.jpg"
    },
    {
        keyword: "shrimppasta",
        name: "Паста с креветками",
        price: 340,
        category: "main",
        kind: "fish",
        count: "280 г",
        image: "images/shrimppasta.jpg"
    },

    {
        keyword: "saladwithegg",
        name: "Корейский салат с овощами и яйцом",
        price: 330,
        category: "salad",
        kind: "veg",
        count: "250 г",
        image: "images/saladwithegg.jpg"
    },
    {
        keyword: "caesar_salad",
        name: "Цезарь с цыпленком",
        price: 370,
        category: "salad",
        kind: "meat",
        count: "220 г",
        image: "images/caesar.jpg"
    },
    {
        keyword: "caprese",
        name: "Капрезе с моцарелой",
        price: 350,
        category: "salad",
        kind: "veg",
        count: "235 г",
        image: "images/caprese.jpg"
    },
    {
        keyword: "tuna_salad",
        name: "Салат с тунцом",
        price: 480,
        category: "salad",
        kind: "fish",
        count: "250 г",
        image: "images/tunasalad.jpg"
    },
    {
        keyword: "frenchfries1",
        name: "Картофель фри с соусом цезарь",
        price: 280,
        category: "salad",
        kind: "veg",
        count: "235 г",
        image: "images/frenchfries1.jpg"
    },
    {
        keyword: "frenchfries2",
        name: "Картофель фри с кетчупом",
        price: 260,
        category: "salad",
        kind: "veg",
        count: "235 г",
        image: "images/frenchfries2.jpg"
    },
    {
        keyword: "orange_juice",
        name: "Апельсиновый сок",
        price: 120,
        category: "drink",
        kind: "cold",
        count: "300 мл",
        image: "images/orangejuice.jpg"
    },
    {
        keyword: "apple_juice",
        name: "Яблочный сок",
        price: 90,
        category: "drink",
        kind: "cold",
        count: "300 мл",
        image: "images/applejuice.jpg"
    },
    {
        keyword: "carrot_juice",
        name: "Морковный сок",
        price: 110,
        category: "drink",
        kind: "cold",
        count: "300 мл",
        image: "images/carrotjuice.jpg"
    },
    {
        keyword: "cappuccino",
        name: "Капучино",
        price: 180,
        category: "drink",
        kind: "hot",
        count: "300 мл",
        image: "images/cappuccino.jpg"
    },
    {
        keyword: "greentea",
        name: "Зеленый чай",
        price: 100,
        category: "drink",
        kind: "hot",
        count: "300 мл",
        image: "images/greentea.jpg"
    },
    {
        keyword: "tea",
        name: "Чёрный чай",
        price: 90,
        category: "drink",
        kind: "hot",
        count: "300 мл",
        image: "images/tea.jpg"
    },
    {
        keyword: "baklava",
        name: "Пахлава",
        price: 220,
        category: "dessert",
        kind: "medium",
        count: "300 г",
        image: "images/baklava.jpg"
    },
    {
        keyword: "checheesecake",
        name: "Чизкейк",
        price: 240,
        category: "dessert",
        kind: "small",
        count: "125 г",
        image: "images/checheesecake.jpg"
    },
    {
        keyword: "chocolatecheesecake",
        name: "Шоколадный чизкейк",
        price: 260,
        category: "dessert",
        kind: "small",
        count: "125 г",
        image: "images/chocolatecheesecake.jpg"
    },
    {
        keyword: "chocolatecake",
        name: "Шоколадный торт",
        price: 270,
        category: "dessert",
        kind: "small",
        count: "140 г",
        image: "images/chocolatecake.jpg"
    },
    {
        keyword: "donuts2",
        name: "Пончики (3 штуки)",
        price: 410,
        category: "dessert",
        kind: "medium",
        count: "350 г",
        image: "images/donuts2.jpg"
    },
    {
        keyword: "donuts",
        name: "Пончики (6 штук)",
        price: 650,
        category: "dessert",
        kind: "large",
        count: "700 г",
        image: "images/donuts.jpg"
    }
];