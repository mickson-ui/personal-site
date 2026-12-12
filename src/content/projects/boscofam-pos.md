---
# TODO(mickson): add the inventory, manager PIN, and product-edit frames when those source screens are exported. The till cover is the only file in the asset set.
# TODO(mickson): replace the outcome paragraph after the shop test, with a figure you can stand behind.
title: BoscoFam POS
summary: A live till for a family shop in Ghana, sales on a phone, including when the connection drops, then synced later. Managers can edit a product on the same phone.
listSummary: A live till for a family shop in Ghana, including offline sales and manager PIN product editing.
lede: A live till for a family shop in Ghana.
yearLabel: '2026'
role: Build
disciplines:
  - build
tags:
  - React
  - Vite
  - Express
  - Postgres
featured: true
order: 1
cover: image
image: boscofam/till-cart-cover.png
imageAlt: BoscoFam POS sale screen with products, an empty cart, and a payment panel for a walk-in customer.
facts:
  - label: Role
    value: Designer and developer
  - label: Year
    value: '2026'
  - label: Type
    value: Build · deployed for one shop
  - label: Stack
    value: React, Vite PWA, Express, Postgres
screensLabel: Real product
screensNote: Code lives under mickson-ui. A public repo link will be added if and when the project is public.
screens:
  - src: boscofam/till-cart-cover.png
    alt: BoscoFam POS sale screen with products, an empty cart, and a payment panel. The till is closed until it is opened.
    caption: Sale screen — the live till
---

## The problem

A family shop in Ghana needed a till that works on a phone, including when the internet drops. Sales still have to be taken, then synced later. A manager also needs to edit a product — name, price, details — without changing old receipts.

## What I built

A phone-friendly PWA for the catalogue and for taking sales, with an offline queue that syncs when the connection returns. Managers confirm product edits with a PIN; cashiers are refused. I designed and engineered it for use in one shop.

## Outcome

The app is deployed for the shop. In a sample-data rehearsal, a cash sale queued offline survived a browser restart and synced as a single numbered receipt after reconnection. That verifies the recovery path, not savings or adoption in day-to-day shop use.
