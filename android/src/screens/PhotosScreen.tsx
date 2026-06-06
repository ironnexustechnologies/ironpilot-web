import { Camera } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";

export default function PhotosScreen() {
  return (
    <>
      <AppHeader title="Photos" />
      <div className="flex-1 overflow-y-auto">
        <EmptyState
          icon={Camera}
          title="Photos coming in v1.1"
          description="Camera capture, EXIF GPS tagging, and AI-powered analysis for roof / solar / inspection verticals ship in the next release."
          cta={{ label: "Go to jobs", to: "/jobs" }}
        />
      </div>
      <BottomNav />
    </>
  );
}
