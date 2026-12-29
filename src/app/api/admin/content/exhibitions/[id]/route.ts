import apiHandler from "@/lib/nextApiHandler";

import deleteHandler from "./delete";
import patchHandler from "./patch";

export const DELETE = apiHandler(deleteHandler);
export const PATCH = apiHandler(patchHandler);
