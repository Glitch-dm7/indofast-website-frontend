import { deliver } from "../deliver";
import { parseRetrofit } from "../../retrofit/enquiry";
export function POST(request: Request) {
  return deliver(request, process.env.RETROFIT_ENQUIRY_URL, parseRetrofit);
}
