import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

interface UserProfileModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserProfileModal({ open, onOpenChange }: UserProfileModalProps) {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  
  const [name, setName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [location, setLocation] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Sync state when modal opens or user object changes
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setMobileNumber(user.mobile_number || "");
      setLocation(user.location || "");
    }
  }, [user, open]);

  const handleSave = async () => {
    setIsSaving(true);
    const result = await updateProfile({ name, mobile_number: mobileNumber, location });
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
        <DialogHeader className="flex flex-row items-center justify-between pb-6 border-b border-border mb-6 space-y-0">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-14 w-14 border border-border shadow-sm">
                <AvatarImage src="" alt={name || "User"} />
                <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                  {name ? name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex flex-col">
              <DialogTitle className="text-lg font-semibold">{name || "Your name"}</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {user.email}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right text-muted-foreground text-sm font-medium">
              Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="your name"
              className="col-span-3 border-none bg-secondary/50 focus-visible:ring-1"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right text-muted-foreground text-sm font-medium">
              Email account
            </Label>
            <Input
              id="email"
              value={user.email}
              disabled
              className="col-span-3 border-none bg-secondary/30 text-muted-foreground"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="mobile" className="text-right text-muted-foreground text-sm font-medium leading-tight">
              Mobile number
            </Label>
            <Input
              id="mobile"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="Add number"
              className="col-span-3 border-none bg-secondary/50 focus-visible:ring-1"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="location" className="text-right text-muted-foreground text-sm font-medium">
              Location
            </Label>
            <Input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="USA"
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
    </Dialog>
  );
}
