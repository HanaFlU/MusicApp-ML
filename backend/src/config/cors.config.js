import cors from 'cors';
import env from './env.config.js';
import ApiError from '../utils/apiError.util.js';

const corsOptions = {
    origin: function (origin, callback) {
        if (env.NODE_ENV === 'development') {
            // Allow all origins in development mode
            return callback(null, true);
        }
        if (!origin || env.CORS_WHITELIST.includes(origin)) {
            callback(null, true);
        } else {
            callback(new ApiError(403, `CORS policy does not allow access from origin: ${origin}`));
        }
    },
    optionsSuccessStatus: 200, // For legacy browser support
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
};

export default cors(corsOptions);