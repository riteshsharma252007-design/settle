import { ACCESS_COOKIE } from "../lib/constants.js";
import { unauthenticated } from "../lib/errors.js";
import { verifyAccessToken } from "../lib/tokens.js";

export function requireAuth(req, res ,next) {
  const claims = verifyAccessToken(req.cookies[ACCESS_COOKIE]);
  if (!claims) {
    return next(unauthenticated());
  }
  req.user = claims;
  next();
}