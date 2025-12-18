# Otus Apollo Express

Проект состоит из двух частей:
- **Server** - Express сервер с Apollo Server и MongoDB
- **Client** - Vue 3 приложение с Apollo Client

## Структура проекта

```
otus-apollo-express/
├── server/          # Express + Apollo Server + MongoDB
│   ├── src/
│   │   ├── config/      # Конфигурация БД
│   │   ├── models/      # Mongoose модели
│   │   ├── resolvers/   # GraphQL резолверы
│   │   ├── schema/      # GraphQL схемы
│   │   └── index.ts     # Точка входа
│   └── package.json
├── client/          # Vue 3 + Apollo Client
│   ├── src/
│   │   ├── apollo/      # Apollo Client конфигурация
│   │   ├── components/  # Vue компоненты
│   │   └── main.ts      # Точка входа
│   └── package.json
└── package.json     # Корневой package.json
```

## Установка

### Установка всех зависимостей

```bash
npm run install:all
```

Или установите зависимости для каждого проекта отдельно:

```bash
# Установка зависимостей сервера
cd server && npm install

# Установка зависимостей клиента
cd client && npm install
```

## Запуск

### Запуск обоих проектов одновременно

```bash
npm run dev
```

Это запустит:
- Сервер на `http://localhost:3000`
- Клиент на `http://localhost:5173`

### Запуск отдельно

**Сервер:**
```bash
cd server
npm run dev
```

**Клиент:**
```bash
cd client
npm run dev
```

## Настройка

### Сервер

Создайте файл `.env` в папке `server/`:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/otus-apollo-express
```

### Клиент

Клиент настроен на подключение к серверу по адресу `http://localhost:3000/graphql`.

## GraphQL Schema

```graphql
type Product {
  id: ID!
  title: String
  description: String
}

type Query {
  product(id: ID!): Product
}
```

## Использование

1. Убедитесь, что MongoDB запущена
2. Запустите сервер: `cd server && npm run dev`
3. Запустите клиент: `cd client && npm run dev`
4. Откройте браузер на `http://localhost:5173`
5. Введите ID продукта и нажмите "Fetch Product"

## Сборка

```bash
# Сборка сервера
npm run build:server

# Сборка клиента
npm run build:client

# Сборка обоих проектов
npm run build
```

