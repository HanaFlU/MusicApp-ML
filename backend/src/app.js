import express from 'express';
import cookieParser from 'cookie-parser';

import cors from './config/cors.config.js';
import { connectDB } from './config/db.config.js';
import indexRouter from './routes/index.route.js';
import errorHandlerMiddleware from './middlewares/errorHandler.middleware.js';
import ApiError from './utils/apiError.util.js';



const app = express();

app.use(cors);
connectDB();

app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send("welcome to the MeloZone backend");
});


indexRouter(app);

app.use((req, res, next) => {
    next(new ApiError(404, `Route [${req.originalUrl}] Not Found`));
});

app.use(errorHandlerMiddleware);

export default app;





