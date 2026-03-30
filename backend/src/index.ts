import 'dotenv/config';
import express from 'express';
import { corsMiddleware } from './middleware/cors';
import { errorHandler } from './middleware/errorHandler';
import tokensRouter from './routes/tokens';
import redemptionRouter from './routes/redemption';

const app = express();

app.use(corsMiddleware);
app.use(express.json());

app.use('/api/tokens', tokensRouter);
app.use('/api/redemption', redemptionRouter);

app.use(errorHandler);

const PORT = process.env.PORT ?? 4000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend listening on http://localhost:${PORT}`);
  });
}

export default app;
