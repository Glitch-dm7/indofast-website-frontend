import { deliver } from "../deliver";
import { API_ROUTES } from "../../../lib/constants/apiRoutes";
import { parseRetrofit } from "../../retrofit/enquiry";
export function POST(request: Request) {
  return deliver(request, API_ROUTES.ENQUIRIES.SUBMIT_RETROFIT, parseRetrofit, "RETROFIT");
}
