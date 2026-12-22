import { createBrowserRouter } from "react-router";
import Layout from "../Layout";
import Menu from "../Menu";
import Orders from "../Orders";
import Staff from "../Staff";
import Account from "../Account";
export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Menu },
      { path: "favorites", Component: Menu },
      { path: "orders", Component: Orders },
      { path: "login", Component: Account },
      { path: "register", Component: Account },
      { path: "staff", Component: Staff },
      { path: "*", Component: Menu },
    ],
  },
]);
