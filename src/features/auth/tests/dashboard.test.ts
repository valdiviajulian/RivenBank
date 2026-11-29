import assert from "node:assert/strict";
import { test } from "node:test";
import { USER_ROLES } from "../constants/roles";
import { canUsePersonalBanking, getDashboardLinks, getDashboardPath } from "../constants/dashboard";

test("cada rol tiene una ruta distinta y el analista no tiene enlaces bancarios", () => {
  assert.equal(getDashboardPath("user"), "/dashboard/cliente");
  assert.equal(getDashboardPath("support"), "/dashboard/soporte");
  assert.equal(getDashboardPath("analyst"), "/dashboard/analista");
  assert.equal(getDashboardPath("admin"), "/dashboard/admin");
  assert.equal(new Set(USER_ROLES.map(getDashboardPath)).size, 4);
  for (const role of [undefined, null, "__proto__", "admin,user", "superadmin", ["admin"]]) {
    assert.equal(getDashboardPath(role), "/auth/login");
    assert.equal(canUsePersonalBanking(role), false);
  }
  for (const role of USER_ROLES) {
    const links = getDashboardLinks(role);
    assert.equal(links[0].href, getDashboardPath(role));
    assert.equal(links.some((link) => link.href === "/dashboard/banca"), role !== "analyst");
  }
});
