import LoadingDots from "@/components/LoadingDots";

// Chargement d'une page : mêmes points, même position que pendant la navigation.
export default function Loading() {
  return (
    <div className="min-h-[50vh]">
      <LoadingDots />
    </div>
  );
}
