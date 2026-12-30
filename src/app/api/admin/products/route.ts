import apiHandler from "@/lib/nextApiHandler";
import { ADMIN_BULK_RATE_LIMIT } from "@/constants/constants";
import getHandler from "./get";
import postHandler from "./post";

export const GET = apiHandler(getHandler);
export const POST = apiHandler(postHandler, { bucket: "product-create", limit: ADMIN_BULK_RATE_LIMIT });
