import { deliver } from "../deliver";
import { parseJoin } from "../../join/fields";
export function POST(request: Request) {
  return deliver(request, process.env.JOIN_ENQUIRY_URL, parseJoin);
}
