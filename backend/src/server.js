import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import chatRoutes from './routes/chat.routes.js';
import formRoutes from './routes/form.routes.js';
import historyRoutes from './routes/history.routes.js';
import toolsRoutes from './routes/tools.routes.js';

const app = express();

app.use(helmet());
app.use(morgan('dev'));
app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(express.json());

app.get('/api/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/chat', chatRoutes);
app.use('/api/form', formRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/tools', toolsRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});
