import { Download, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { programmeDownload } from "@/lib/event-content";

export function ProgrammeDownloadActions() {
  return (
    <div className="mt-4 flex flex-wrap gap-3 font-gujarati">
      <Button asChild className="min-h-12 max-w-full whitespace-normal text-left">
        <a href={programmeDownload.url} download={programmeDownload.filename}>
          <Download className="shrink-0" />{programmeDownload.downloadLabel}
        </a>
      </Button>
      <Button asChild variant="outline" className="min-h-12 max-w-full whitespace-normal text-left">
        <a href={programmeDownload.url} target="_blank" rel="noopener noreferrer">
          <Maximize2 className="shrink-0" />{programmeDownload.viewLabel}
        </a>
      </Button>
    </div>
  );
}