// Zod schema for the dashboard's month query.

import { z } from "zod";
import { monthSchema } from "./common.js";

export const getDashboardSchema = z.object({ query: z.object({ month: monthSchema }) });
