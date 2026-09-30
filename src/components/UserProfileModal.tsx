import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Camera, X } from "lucide-react";
import { useRef } from "react";
import { ImageCropper } from "@/components/ImageCropper";
import { useLanguage } from "@/contexts/LanguageContext";

interface UserProfileModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserProfileModal({ open, onOpenChange }: UserProfileModalProps) {
  const { t } = useLanguage();
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  
  const [name, setName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [location, setLocation] = useState("");
  const [profilePicture, setProfilePicture] = useState<string | undefined>();
  const [rawImageToCrop, setRawImageToCrop] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state when modal opens or user object changes
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setMobileNumber(user.mobile_number || "");
      setLocation(user.location || "");
      setProfilePicture(user.profile_picture || undefined);
    }
  }, [user, open]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 2MB.",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setRawImageToCrop(event.target.result as string);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCropComplete = (croppedBase64: string) => {
    setProfilePicture(croppedBase64);
  };

  const handleSave = async () => {
    setIsSaving(true);
    const result = await updateProfile({ name, mobile_number: mobileNumber, location, profile_picture: profilePicture });
    setIsSaving(false);
    
    if (result.success) {
      toast({
        title: "Profile updated",
        description: "Your changes have been saved successfully.",
      });
      onOpenChange(false);
    } else {
      toast({
        title: "Update failed",
        description: result.error,
        variant: "destructive",
      });
    }
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] p-6 rounded-2xl border-none shadow-2xl">
        <DialogHeader className="flex flex-col items-center justify-center pb-6 border-b border-border mb-6 space-y-4">
          <div className="relative group">
            <div className="cursor-pointer relative" onClick={() => fileInputRef.current?.click()}>
              <Avatar className="h-28 w-28 border-4 border-background shadow-xl group-hover:opacity-80 transition-opacity">
                <AvatarImage src={profilePicture || ""} alt={name || "User"} className="object-cover" />
                <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                  {name ? name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="h-8 w-8 text-white" />
              </div>
            </div>
            
            {profilePicture && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setProfilePicture("");
                }}
                className="absolute top-0 right-0 bg-destructive text-destructive-foreground rounded-full p-1.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/90 focus:outline-none"
                title="Remove image"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />
          </div>
          <div className="flex flex-col items-center">
            <DialogTitle className="text-2xl font-bold">{name || "Your name"}</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-1">
              {user.email}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="space-y-5">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right text-muted-foreground text-sm font-medium">{t("profile.name")}</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("profile.placeholder.name")}
              className="col-span-3 border-none bg-secondary/50 focus-visible:ring-1"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right text-muted-foreground text-sm font-medium">{t("profile.emailAccount")}</Label>
            <Input
              id="email"
              value={user.email}
              disabled
              className="col-span-3 border-none bg-secondary/30 text-muted-foreground"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="mobile" className="text-right text-muted-foreground text-sm font-medium leading-tight">{t("profile.mobileNumber")}</Label>
            <Input
              id="mobile"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder={t("profile.placeholder.addNumber")}
              className="col-span-3 border-none bg-secondary/50 focus-visible:ring-1"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="location" className="text-right text-muted-foreground text-sm font-medium">{t("profile.location")}</Label>
            <Input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t("profile.placeholder.usa")}
              className="col-span-3 border-none bg-secondary/50 focus-visible:ring-1"
            />
          </div>
        </div>

        <div className="mt-8 flex">
          <Button onClick={handleSave} disabled={isSaving} className="bg-blue-500 hover:bg-blue-600 text-white border-none shadow-sm rounded-lg px-6">
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Change
          </Button>
        </div>
      </DialogContent>

      {rawImageToCrop && (
        <ImageCropper
          open={!!rawImageToCrop}
          imageSrc={rawImageToCrop}
          onClose={() => setRawImageToCrop(null)}
          onCropComplete={handleCropComplete}
        />
      )}
    </Dialog>
  );
}
