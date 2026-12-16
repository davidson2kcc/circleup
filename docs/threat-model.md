# Threat model (first draft)

Reviewed by all three members; M1 keeps it up to date. Format: threat, how it could
happen, what we do about it, who checks the fix.

| #   | Threat                  | How it could happen                                                             | Mitigation (enforced on the server)                                                                                   | Owner |
| --- | ----------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ----- |
| 1   | Location-sharing abuse  | Someone tracks a person who did not agree, or after sharing should have stopped | Sharing is per group, needs an expiry, stops automatically, only group members can read it, user can stop at any time | M2    |
| 2   | Invite-link leak        | A link is posted publicly and strangers join                                    | Random tokens, expiry, optional max uses, owner can revoke, server checks age and group size on join                  | M1    |
| 3   | Age spoofing            | User enters a fake date of birth, or the app skips the check                    | The age check runs on the backend against the current rule; the app check is only for convenience                     | M1    |
| 4   | Upload attacks          | Huge files, wrong file types, scripts disguised as images, GPS data in photos   | Size and quota limits from rules, type check on the server, strip EXIF, store files outside the app server            | M3    |
| 5   | Call-room hijacking     | Non-member guesses a room name and joins                                        | Call tokens issued only after a membership check, random room names, participant cap, max duration                    | M2    |
| 6   | Stolen or reused tokens | Access or refresh token leaks                                                   | Short-lived access tokens, hashed refresh tokens, logout revokes them                                                 | M1    |
| 7   | Race conditions         | Two people join at the same moment and exceed the max group size                | Transaction or row lock around join                                                                                   | M1    |
| 8   | Money errors            | Rounding makes shares not add up                                                | Integer cents, deterministic leftover cents, test that balances sum to zero                                           | M3    |
| 9   | Secrets in Git          | `.env` or keys committed                                                        | `.gitignore`, `.env.example`, review checks                                                                           | All   |
