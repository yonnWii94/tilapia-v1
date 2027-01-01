Commerce workflows use the existing ecommerce context and browser persistence with user-scoped records; this preserves compatibility with the current demo account system and does not imply server-side authorization or real payments.
Auction commission is explicitly configured per listing and recorded once at settlement; browser calculations are estimates, not actual payment collection.
Delivery missions share browser-persisted records linked by order ID, with driver ownership, sequential timestamped stages, manual temperature readings and declared handover proof; this keeps the existing local commerce flow connected without claiming live operator integration.
Central administration is a nonprivileged local demonstration view and must never grant Cloud access from a browser-selected profile; real administration requires server-validated roles.
QR receipt identifiers contain only order ID and a receipt token, never customer addresses or credentials; this limits information printed on delivery labels.
Fisherman operations use user-scoped browser records and publish landing lots through the existing ecommerce context with vessel and capture references; this preserves shared commerce without implying official declarations or multi-device synchronization.

FishTradeContext coordinates local landing lots and purchase offers; received quantities remain unverified reservations until provider verification, so a browser-declared reference never establishes payment.
Stock rules reserve the entire order in one local update and preserve physical, reserved and available quantities with append-only movements; local updates do not guarantee cross-device atomicity.
