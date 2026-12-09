import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./Layout/Layout";
import Signin from "./Pages/Auth/Signin";
import Signup from "./Pages/Auth/Signup";

import Dashboard from "./Pages/Dashboard";
import Budget from "./Pages/Budget";
import CreateBudget from "./Pages/CreateBudget";
import BudgetDetails from "./Pages/BudgetDetails";
import { AuthProvider } from "./Context/AuthContext";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,

    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: "signin",
        element: <Signin />,
      },

      {
        path: "/signup",
        element: <Signup />,
      },
      {
        path: "/dashboard",
        element: <Dashboard />,
      },
      {
        path: "/budget",
        element: <Budget />,
      },
      {
        path: "/createbudget",
        element: <CreateBudget />,
      },

      {
        path: "/budget/:id",
        element: <BudgetDetails />,
      },
    ],
  },
]);
function App() {
  return (
    <>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </>
  );
}

export default App;
