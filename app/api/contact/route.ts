import { deliver } from "../deliver";
import { parseEnquiry, validate } from "../../contactus/enquiry";
export function POST(request: Request) {
  return deliver(request, process.env.CONTACT_ENQUIRY_URL, (body) => {
    const e = parseEnquiry(body);
    return e && !Object.keys(validate(e)).length ? e : null;
  });
}
