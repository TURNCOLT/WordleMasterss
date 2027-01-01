import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Avatar from "@/components/profile/Avatar";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/lib/profile-context";
import { updateAvatar } from "@/lib/server-fns";

export default function AvatarUploader() {
  const { profile, setProfile } = useProfile();
  const saveAvatar = useServerFn(updateAvatar);
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      const updated = await saveAvatar({ data: { avatar_url: file_url } });
      setProfile(updated);
    } catch (err) {
      setError(err.message || "That picture did not upload. Try a smaller one.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar src={profile?.avatar_url} name={profile?.nickname} className="h-20 w-20 text-2xl" />
      <div className="space-y-1.5">
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="gap-1.5"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
          {profile?.avatar_url ? "Change picture" : "Add picture"}
        </Button>
        <p className="max-w-[16rem] text-xs text-muted-foreground">
          JPG or PNG. Stored publicly — anyone with the link can open it.
        </p>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    </div>
  );
}
