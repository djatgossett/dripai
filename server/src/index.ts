import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import outfitRouter from './routes/outfit';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api', outfitRouter);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`drip.ai server running on port ${PORT}`);
});
