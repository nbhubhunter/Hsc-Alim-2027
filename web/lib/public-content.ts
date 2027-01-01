import "server-only";

import { getContentItems } from "./content";

export async function publicItems(type: string) {
  try {
    return await getContentItems(type);
  } catch {
    return [];
  }
}
