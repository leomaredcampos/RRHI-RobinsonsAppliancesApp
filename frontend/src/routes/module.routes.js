// src/routes/module.routes.js
import MainDashboardLayout from '../components/modules/Dashboard/MainDashboardLayout';
import TicketingLayout from '../components/modules/Ticketing/TicketingLayout';
import ITLayout from '../components/modules/IT/ITLayout';
import MerchLayout from '../components/modules/Merch/MerchLayout';

// Module Registry - katulad ng backend routes
const moduleRoutes = {
  // Dashboard
  "bodyform": (props) => <MainDashboardLayout {...props} />,
  
  // Ticketing
  "ticketing": (props) => <TicketingLayout {...props} />,
  
  // IT Module
  "it": (props) => <ITLayout {...props} pageType="dashboard" />,
  "it-new": (props) => <ITLayout {...props} pageType="new" />,
  "it-report": (props) => <ITLayout {...props} pageType="report" />,
  
  // Merch
  "merch": (props) => <MerchLayout {...props} />,
  
  // DDA (placeholder)
  "dda": () => (
    <div style={{ padding: "20px", width: "100%" }}>
      <h2>DDA Module (To be implemented)</h2>
      <button onClick={() => props.onReturn && props.onReturn()}>
        Return to Main Dashboard
      </button>
    </div>
  )
};

export default moduleRoutes;