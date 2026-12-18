# Лабораторная 3 — Carts: Zod, Auth.js, роли, тесты

    cp .env.example .env.local     # задайте AUTH_SECRET (npx auth secret)
    npm install
    npm run dev                    # http://localhost:3000
    npm test                       # тесты
    npm run coverage               # тесты + покрытие

Вход: логины и пароли берутся из DummyJSON (https://dummyjson.com/users?select=username,password,role).
Администратор — `emilys` / `emilyspass`; обычный пользователь — любой пользователь с role: user.
Права: user — просмотр, создание и изменение; admin — плюс удаление. Права проверяются на сервере (lib/access.ts).
