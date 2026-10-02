import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Leaf, Loader2, Shield } from "lucide-react";
import loginBg from "@/assets/login-bg.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { setOperatorAuth } from "@/components/OperatorProtectedRoute";
import { useLanguage } from "@/contexts/LanguageContext";
import api from "@/services/api";

const OperatorLogin = () => {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      toast({ title: "Please enter the operator password", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      await api.post("/operator/login", { password });
      setOperatorAuth(true);
      navigate("/operator/dashboard");
    } catch {
      toast({
        title: "Authentication failed",
        description: "Invalid operator password",
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative"
      style={{ backgroundImage: `url(${loginBg})`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />

      <div className="w-full max-w-md animate-fade-in relative z-10">
        <div className="text-center mb-8">
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 inline-flex rounded-2xl p-3 mb-4 shadow-lg">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">{t('operator.panel')}</h1>
          <p className="text-muted-foreground mt-1">{t('operator.administration')}</p>
        </div>

        <div className="bg-card rounded-xl shadow-card p-8 border border-border">
          <h2 className="text-xl font-display font-semibold mb-6">{t('operator.passwordPrompt')}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="operator-password">Password</Label>
              <Input
                id="operator-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Access Dashboard
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OperatorLogin;
