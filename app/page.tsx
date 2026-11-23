import Home from "./HomeClient";
import { jsonLd } from "../src/lib/machine-profile";

// The JSON-LD graph (person and every listed paper) belongs to the home page only.
export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()) }} />
      <Home />
    </>
  );
}
