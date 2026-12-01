import { createFileRoute } from "@tanstack/react-router";
import { policyRoute } from "@/features/hotel-site/policy-route";

export const Route = createFileRoute("/how-to-book")(policyRoute("how-to-book"));
