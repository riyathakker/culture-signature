import { api, toQueryString } from "./api";
import { User } from "@/types";

export class CustomerService {
  static async getAll(params?: { page?: number; limit?: number; query?: string; role?: string }): Promise<User[] | { items: User[]; total: number }> {
    return api<User[] | { items: User[]; total: number }>({
      method: "GET",
      endpoint: `/admin/users${toQueryString(params)}`,
    });
  }
}
