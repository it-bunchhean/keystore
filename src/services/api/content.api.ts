import type { ContentService } from "../contracts";
import { NotImplementedError } from "../http";

/**
 * Spring Boot integration placeholder.
 *
 * Expected endpoint (adjust to the backend contract):
 *   GET /testimonials
 */
export const contentApi: ContentService = {
  async getTestimonials() {
    // TODO(spring-boot): return apiFetch<Testimonial[]>("/testimonials");
    throw new NotImplementedError("contentApi.getTestimonials");
  },
};
