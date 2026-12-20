import { deliver } from "../deliver";
import { API_ROUTES } from "../../../lib/constants/apiRoutes";
import { parseCareer, careerErrors } from "../../career/enquiry";

export function POST(request: Request) {
  return deliver(request, API_ROUTES.ENQUIRIES.SUBMIT_CAREER, (body) => {
    const enquiry = parseCareer(body);
    return enquiry && !Object.keys(careerErrors(enquiry)).length ? enquiry : null;
  }, "CAREER");
}
