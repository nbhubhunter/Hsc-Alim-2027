import "server-only";

import { executeSql } from "./db";

export async function audit(
  adminEmail: string,
  action: string,
  entityType: string,
  entityId: string
) {
  await executeSql(
    "INSERT INTO admin_audit_logs (admin_email, action, entity_type, entity_id, created_at) VALUES (?, ?, ?, ?, ?)",
    [adminEmail, action, entityType, entityId, Date.now()]
  );
}
