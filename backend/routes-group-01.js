// Group 01 - auth, ticket, store only (user + pia already in index.js)
import authRoutes from "./routes/auth.routes.js";
import ticketRoutes from "./routes/ticket.routes.js";
import storeRoutes from "./routes/store.routes.js";

const group01Routes = [
  authRoutes,
  ticketRoutes,
  storeRoutes
];

console.log(`✅ Group 01 loaded: ${group01Routes.length} routes`);
export default group01Routes;
