import apiHandler from "@/lib/nextApiHandler";
import { ADMIN_BULK_RATE_LIMIT } from "@/constants/constants";

import deleteHandler from "./delete";
import postHandler from "./post";

export const DELETE = apiHandler(deleteHandler);
export const POST = apiHandler(postHandler, { bucket: "upload", limit: ADMIN_BULK_RATE_LIMIT });
