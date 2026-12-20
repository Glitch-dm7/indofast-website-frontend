import { deliver } from "../deliver";
import { API_ROUTES } from "../../../lib/constants/apiRoutes";
import { parseEnquiry, validate } from "../../contactus/enquiry";
export function POST(request: Request) {
  return deliver(request, API_ROUTES.ENQUIRIES.SUBMIT_CONTACT, (body) => {
    const e = parseEnquiry(body);
    return e && !Object.keys(validate(e)).length ? e : null;
  }, "CONTACT");
}
