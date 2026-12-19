import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { api } from "../lib/api-client";

export default function Uploader(): React.JSX.Element {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">("idle");
  const upload = async (): Promise<void> => {
    if (!file) return;
    setStatus("uploading");
    try {
      const res = await api.storage.presign.$post({
        json: { filename: file.name, mime: file.type, size: file.size },
      });
      if (!res.ok) throw new Error("presign failed");
      const { uploadUrl, fileId } = (await res.json()) as unknown as {
        uploadUrl: string;
        fileId: string;
      };
      const put = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "content-type": file.type },
        body: file,
      });
      if (!put.ok) throw new Error("upload failed");
      const confirm = await api.storage.confirm.$post({ json: { id: fileId } });
      if (!confirm.ok) throw new Error("confirm failed");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };
  return (
    <div className="flex items-center gap-2">
      <Input
        type="file"
        aria-label="Choose file to upload"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />
      <Button onClick={upload} disabled={!file || status === "uploading"}>
        Upload
      </Button>
      {status !== "idle" ? <span className="text-sm">{status}</span> : null}
    </div>
  );
}
