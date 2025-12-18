import express, { Request, Response } from 'express';
import { ApolloServer } from 'apollo-server-express';
import cors from 'cors';
// Импортируем модели ПЕРЕД подключением к БД для их регистрации в Mongoose
import './models/ImageModel';
import './models/ProductVariant';
import './models/Product';
import { connectDatabase } from './config/database';
import { typeDefs } from './schema/schema';
import { resolvers } from './resolvers/resolvers';

const app = express();
const PORT = process.env.PORT || 3000;

// CORS для работы с клиентом
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
);

// Middleware для парсинга JSON
app.use(express.json());

// Подключение к MongoDB
connectDatabase();

// Создание Apollo Server
const apolloServer = new ApolloServer({
  typeDefs,
  resolvers,
});

// Функция для запуска сервера
async function startServer() {
  await apolloServer.start();
  apolloServer.applyMiddleware({ app, path: '/graphql' });

  // Базовый маршрут
  app.get('/', (req: Request, res: Response) => {
    res.json({
      message: 'Hello, Express with Apollo Server and TypeScript!',
      graphql: `http://localhost:${PORT}${apolloServer.graphqlPath}`,
    });
  });

  // Пример API маршрута
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Запуск сервера
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`GraphQL endpoint: http://localhost:${PORT}${apolloServer.graphqlPath}`);
  });
}

startServer();
