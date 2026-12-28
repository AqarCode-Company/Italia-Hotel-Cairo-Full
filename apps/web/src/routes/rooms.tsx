import { Outlet, createFileRoute } from "@tanstack/react-router";

// The list and each room set their own title and canonical address.
export const Route = createFileRoute("/rooms")({
  component: () => <Outlet />,
});
