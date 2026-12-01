import { Compass } from "lucide-react";
import { Screen } from "../components/layout";
import { ButtonLink, EmptyState } from "../components/ui";

export default function NotFound() {
  return (
    <Screen title="Not found" back="/home">
      <EmptyState icon={<Compass className="size-7" aria-hidden />} title="We couldn’t find that page" action={<ButtonLink to="/home">Go to Find Care</ButtonLink>}>
        The link may be out of date, or the demo data was reset.
      </EmptyState>
    </Screen>
  );
}
