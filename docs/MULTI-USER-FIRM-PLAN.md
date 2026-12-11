# Plan: several staff on one firm subscription (not built)

Status: design only. It needs server changes and a decision on how payroll data is shared, so it was not built in the 1.17.0 release.

## Goal
A CA or HR firm buys one subscription and gives each staff member their own sign-in. Each person sees the establishments assigned to them.

## Constraint that shapes everything
Payroll data stays in the browser and is never sent to Techmin. A staff member therefore cannot see another person's data through the service. Two workable designs:

1. **Seats only (recommended first step).** The firm owner invites staff by e-mail. Each seat is a normal account that shares the firm's subscription status. Data sharing between staff stays what it is today: the owner hands over an establishment backup (encrypted backup, password sent separately). No payroll data touches the service.
2. **Shared workspace file.** Staff open the same save file on a shared drive (the tool already saves to a chosen file). Conflicts are possible, so this needs a lock note and a "last saved by" line before it is offered.

## Service changes for seats
- `Firms` sheet: firm id, owner e-mail, seat limit, paid until.
- `Tool_Users`: add firm id and role (owner or member).
- `sub.status` returns the firm's paid-until for members.
- New actions: `firm.invite`, `firm.accept`, `firm.remove`, `firm.list` (owner only, ADMIN key not needed).
- Price: to be decided by the owner (per seat or a firm plan). No price is set here.
- Invoice: issued to the firm GSTIN.

## Open decisions for the owner
- Seat price and seat limit.
- Whether members may see the billing page.
- Whether removal of a member should also end any open sessions at once.

## Tests needed
Invite, accept, remove, seat limit, expiry of the firm plan, a member signing in after the owner's plan ends.
