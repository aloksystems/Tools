import { permanentRedirect } from "next/navigation";

// Legacy route preserved for old bookmarks; /notes is the canonical path.
export default function PromptsPage() {
  permanentRedirect("/notes");
}
