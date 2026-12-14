# Testing Checklist

Complete these manual checks with a local MongoDB instance and test accounts. Do not use real personal data.

## Authentication

- [ ] Register a user
- [ ] Block duplicate email
- [ ] Login with correct password
- [ ] Reject incorrect password
- [ ] Access protected profile
- [ ] Reject missing or invalid token

## Items

- [ ] Create lost item
- [ ] Create found item
- [ ] Upload valid image
- [ ] Reject invalid file
- [ ] Reject image larger than 5 MB
- [ ] View all items
- [ ] View one item
- [ ] Search items
- [ ] Apply filters
- [ ] Update own item
- [ ] Reject update by another user
- [ ] Delete own item

## Claims

- [ ] Submit claim for found item
- [ ] Reject claim for lost item
- [ ] Reject claim on own item
- [ ] Reject duplicate claim
- [ ] View personal claims
- [ ] Reporter views item claims
- [ ] Approve claim
- [ ] Reject claim
- [ ] Verify item becomes claimed after approval

## Admin

- [ ] View statistics
- [ ] View users
- [ ] Change a user role
- [ ] Delete another user
- [ ] View claims
- [ ] Delete an item and its claims
- [ ] Reject admin routes for normal users

## Frontend

- [ ] Check every navigation link
- [ ] Check form errors
- [ ] Check logout
- [ ] Check mobile layout
- [ ] Check empty states
- [ ] Check item without image
- [ ] Check admin page protection
