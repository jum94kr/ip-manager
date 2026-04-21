"use client";

import { Button } from "@/components/ui/button";

export function DownloadTextButton({
  text,
  filename
}: {
  text: string;
  filename: string;
}) {
  function handleDownload() {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button type="button" variant="secondary" onClick={handleDownload}>
      TXT 다운로드
    </Button>
  );
}
