import { RouterProvider } from "react-router";
import { router } from "./routes";
import Store from "../state";
export default function App() {
  return (
    <Store>
      <RouterProvider router={router} />
    </Store>
  );
}
