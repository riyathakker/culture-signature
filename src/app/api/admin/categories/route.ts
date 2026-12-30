import apiHandler from "@/lib/nextApiHandler";

import deleteHandler from "./delete";
import postHandler from "./post";
import patchHandler from "./patch";

export const DELETE = apiHandler(deleteHandler);
export const POST = apiHandler(postHandler);
export const PATCH = apiHandler(patchHandler);
