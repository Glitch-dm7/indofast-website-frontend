import { deliver } from "../deliver";
import { API_ROUTES } from "../../../lib/constants/apiRoutes";
import { parseJoin } from "../../join/fields";
export function POST(request: Request) {
  return deliver(request, API_ROUTES.ENQUIRIES.SUBMIT_JOIN, parseJoin, "JOIN");
}
