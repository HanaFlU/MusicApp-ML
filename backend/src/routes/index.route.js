import authRoute from './auth.route.js';
import roleRoute from './role.route.js';
import permissionRoute from './permission.route.js';
import { protect } from '../middlewares/auth.middleware.js';
const indexRouter = (app) => {
    // const ADMIN_PREFIX = process.env.ADMIN_PREFIX || '/admin';
    const API_PREFIX = process.env.API_PREFIX || '/api';

    app.use(`${API_PREFIX}/auth`, authRoute);
    app.use(`${API_PREFIX}/roles`, protect, roleRoute);
    app.use(`${API_PREFIX}/permissions`, protect, permissionRoute); // Assuming permissions are managed under roles
    // app.use(`${API_PREFIX}/users`, userRoute);
    // app.use(`${API_PREFIX}/songs`, songRoute);
    // app.use(`${API_PREFIX}/playlists`, playlistRoute);
    // app.use(`${API_PREFIX}/albums`, albumRoute);
    // app.use(`${API_PREFIX}/artists`, artistRoute);
    // app.use(`${API_PREFIX}/comments`, commentRoute);
    // app.use(`${API_PREFIX}/likes`, likeRoute);

}

export default indexRouter;