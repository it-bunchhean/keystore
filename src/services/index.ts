import { env } from "@/lib/env";
import {
  mockAdminService,
  mockContentService,
  mockProductService,
} from "@/data/mock-services";
import { adminApi } from "./api/admin.api";
import { authApi } from "./api/auth.api";
import { contentApi } from "./api/content.api";
import { productsApi } from "./api/products.api";
import type {
  AdminService,
  AuthService,
  ContentService,
  ProductService,
} from "./contracts";

/**
 * Single switch between mock data and the Spring Boot API.
 * Components and pages import services from here, never from `@/data`.
 */
export const productService: ProductService = env.useMocks
  ? mockProductService
  : productsApi;

/** Customer auth always calls the Spring Boot API, regardless of the mock flag. */
export const authService: AuthService = authApi;

export const contentService: ContentService = env.useMocks
  ? mockContentService
  : contentApi;

export const adminService: AdminService = env.useMocks
  ? mockAdminService
  : adminApi;

export type {
  AdminService,
  AuthService,
  ContentService,
  ProductService,
} from "./contracts";
