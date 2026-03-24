import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage, LANGUAGES } from "@/contexts/LanguageContext";
import { Leaf, Loader2, Globe } from "lucide-react";
import loginBg from "@/assets/login-bg.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { language, setLanguage, t, setShowLanguageModal } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }

    setLoading(true);

    const result = await login(email, password);
    if (result.success) {
      navigate("/dashboard");
    } else {
      toast({ title: "Login failed", description: result.error, variant: "destructive" });
    }

    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative"
      style={{ backgroundImage: `url(${loginBg})`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />

      {/* Language toggle - top right */}
      <button
        onClick={() => setShowLanguageModal(true)}
        className="absolute top-4 right-4 z-20 flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
      >
        <Globe className="h-3.5 w-3.5" />
        {LANGUAGES.find((l) => l.code === language)?.nativeName || language}
      </button>

      <div className="w-full max-w-md animate-fade-in relative z-10">
        <div className="text-center mb-8">
          <div className="gradient-hero inline-flex rounded-2xl p-3 mb-4 shadow-hero">
            <Leaf className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">{t("app.name")}</h1>
          <p className="text-muted-foreground mt-1">{t("login.subtitle")}</p>
        </div>

        <div className="bg-card rounded-xl shadow-card p-8 border border-border">
          <h2 className="text-xl font-display font-semibold mb-6">{t("login.welcomeBack")}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t("login.email")}</Label>
              <Input id="email" type="email" placeholder="farmer@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t("login.password")}</Label>
              <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {t("login.signIn")}
            </Button>
          </form>
          <p className="text-sm text-muted-foreground text-center mt-6">
            {t("login.noAccount")}{" "}
            <Link to="/signup" className="text-primary font-medium hover:underline">{t("login.signUp")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
