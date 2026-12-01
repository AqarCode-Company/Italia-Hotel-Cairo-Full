import { createFileRoute } from "@tanstack/react-router";
import { policyRoute } from "@/features/hotel-site/policy-route";

export const Route = createFileRoute("/hotel-policies")(policyRoute("hotel-policies"));
