import { deliver } from "../deliver";
import { parseCareer, careerErrors } from "../../career/enquiry";

export function POST(request: Request) {
  return deliver(request, process.env.CAREER_ENQUIRY_URL, (body) => {
    const data = parseCareer(body);
    return data && !Object.keys(careerErrors(data)).length ? data : null;
  });
}
