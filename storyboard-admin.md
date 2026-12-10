# storyboard — the REMOTE app's ADMIN console

> Scoped mirror of `genumsolutions-app/storyboard-admin.md`. The remote app
> owns the fleet/control console; only the tabs/sections in
> `mobile/src/config/adminScope.ts` are rendered. Read with
> `mobile/src/screens/AdminScreen.tsx` and `mobile/src/config/adminTabs.ts`.

## 0 · Scope (this app)

Rendered tabs (in canonical order): **Dashboard · Users · Projects · 3D Products · Learning**.
Users-tab sections: **Users · Robot Profiles · Logs**.

Storefront-only tabs (Orders, Electronic Products, Content, Settings) belong to
`genumsolutions-shop`. Content (site services, journal, home copy) is managed
there, not here.

## 1 · Tab inventory

| # | Tab | Sub-tabs | Owner of |
|---|-----|----------|----------|
| 1 | Dashboard | Overview · Activity | Order/user/cart/product/message counts + low-stock; activity log. |
| 2 | Users | Users · Robot Profiles · Logs | Accounts/roles; per-robot profiles; crash/app/user logs + profile entries. |
| 3 | Projects | (none) | `/projects` bundles + kits (product editor with component linker). |
| 4 | 3D Products | Catalog + 8 print sections | `/3d-printing` catalog + print studio (Categories → Reports). |
| 5 | Learning | (none) | Training programs, curriculum highlights, pilot cost lines. |

## 2 · Single-copy map (remote)

| Fact | Its ONE home | Must not appear in |
|------|--------------|--------------------|
| Accounts, roles, tiers | Users → Users | Settings (not rendered here) |
| Per-robot profiles | Users → Robot Profiles | Projects |
| Crash/app/user logs + profile entries | Users → Logs | a separate "Logs" tab |
| Project bundles + kits | Projects | Users → Projects (per-user profiles, different) |
| Print studio | 3D Products → (non-Catalog) | Content (not rendered here) |
| Training/curriculum/pilot costs | Learning | Content |

## 3 · Residues removed

- Duplicate search bar in `UsersSection` (2026-12-10): `renderUserDirHeader()` rendered both in the `FlatList` header and again after the list. Removed the trailing duplicate; added `style={{ flex: 1 }}` to the `FlatList`.
- 3D Products non-Catalog overflow (2026-12-10): `PrintAdminPanel` wrapped in `ScrollView`.
- Projects components hidden by default (2026-12-10): `ComponentLinkerCard` starts expanded.
- Content tab removed from remote scope (2026-12-10): site services/journal/home copy belong to shop.

## 4 · Pins

| Claim | Pinned by |
|-------|-----------|
| Scoped tabs canonical + scope | `admin-parity.test.ts` (5 tests) |
| Type safety | `npx tsc --noEmit` (clean) |

_F-61: source/test-level truth; device pass makes it observed truth._
