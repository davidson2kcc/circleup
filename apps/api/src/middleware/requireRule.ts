import type { RequestHandler } from "express";
import type { RuleKey } from "@circleup/shared";
import { sendProblem } from "./http.js";

export function requireRule(_ruleKey: RuleKey): RequestHandler {
  return (_req, res) => {
    sendProblem(res, 501, "RULE_ENFORCEMENT_NOT_IMPLEMENTED", "Not Implemented");
  };
}
