import { RetrofitPage } from "./RetrofitPage";
import content from "./content.json";
export const metadata = {
  title: "Retrofit | Indofast Energy",
  description: content.intro,
  alternates: { canonical: "https://indofastenergy.com/retrofit" },
};
export default function Page() {
  return <RetrofitPage />;
}
