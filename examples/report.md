# Security test of the Lakeside Books web shop

**This is an example. The shop, the people and the findings are made up.**

Tested 1 to 3 December 2026 by A. Tester, on the test server `shop-test.lakeside.example`, version 2.4

## Summary

We tested the web shop with two test accounts. Customers can see each other's orders, with names and addresses. Fix this first, because it exposes personal data and needs no special skills. The login page also allows unlimited password guesses. Payments and passwords were handled well.

## Scope and limits

- Tested: the web shop and its API on the test server
- Not tested: the payment provider, the mobile app, the office network, denial of service
- Allowed by: written agreement with the shop owner, 28 November 2026

## Findings overview

| No. | Finding | Severity | Status |
|---|---|---|---|
| 1 | Customers can read other customers' orders | 6.5 Medium | Confirmed |
| 2 | No limit on password guesses | 5.3 Medium | Confirmed |

## 1. Customers can read other customers' orders

**Severity:** 6.5 Medium, `CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N`
The score says Medium, but we would fix it first. Names and addresses of all customers are at risk.

**Where:** `GET /api/orders/{id}`

**What is wrong:** The server checks that you are logged in. It doesn't check that the order is yours.

**What could happen:** Any customer could collect names, addresses and orders of the others. The shop may have to report this as a data leak.

**How to repeat it:**
1. Log in as test account A and place an order. Note its number.
2. Log in as test account B.
3. Open the order of account A with that number. The full order is shown.

**Evidence:** 2 December 2026, 10:14 (UTC+05:30). Account B got status 200 and the order of account A. We only opened this one test order.

**How to fix it:** Look up the order by its number and by the logged-in customer. Return 404 if nothing fits.

```python
order = db.get_order(order_id=order_id, customer_id=session.customer_id)
if order is None:
    return not_found()
```

Add an automatic test where customer B asks for an order of customer A.

## 2. No limit on password guesses

**Severity:** 5.3 Medium, `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N`

**Where:** `POST /login`

**What is wrong:** The login accepts any number of wrong passwords, without a delay or a warning.

**What could happen:** Weak or reused passwords of customers can be guessed over time.

**How to repeat it:** Enter a wrong password for your own test account 20 times. The 21st try still gets a normal answer.

**Evidence:** 2 December 2026, 11:02 (UTC+05:30). 20 wrong tries by hand on test account A, no slowdown.

**How to fix it:** Slow down after a few wrong tries, per account and per address. Offer a second login step. Write failed logins to a log and set an alert.

## What is already good

- Payments are handled by the provider, so the shop never sees card numbers
- Passwords are stored with a modern slow hash

## Next steps

1. Fix finding 1 now and check the other API addresses for the same problem
2. Fix finding 2 in the next release
3. Retest both. We removed our two test accounts and three test orders on 3 December
