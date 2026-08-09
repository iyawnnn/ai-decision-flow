import { serve } from "inngest/next";
import { inngest } from "@/src/inngest/client";
import { executeDecisionFlow } from "@/src/inngest/functions/execute-decision-flow";
export const { GET, POST, PUT } = serve({ client: inngest, functions: [executeDecisionFlow] });
