'use client';

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Field,
  FieldGroup,
  FieldSeparator,
} from "@/components/ui/field"
import { useRouter } from "next/navigation"
import { useRole } from "@/app/context/RoleContext"
import { toast } from "sonner"
import { useEffect, useState } from "react"
import { Fingerprint, Landmark, LogIn } from "lucide-react"
import { config } from "@/lib/config"
import { ForgotPasswordForm } from "./forgot-password-form"
import { FirstPasswordForm } from "./first-password-form"
import {
  describePasskeyError,
  hasPlatformAuthenticator,
  isPasskeySupported,
} from "@/lib/passkey"

interface LoginFormProps extends React.ComponentProps<"form"> {
  onModeChange?: (isSpecialMode: boolean) => void;
}

export function LoginForm({
  className,
  onModeChange,
  ...props
}: LoginFormProps) {
  const { login, loginWithPasskey, isLoading } = useRole();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showFirstPassword, setShowFirstPassword] = useState(false);
  const [passkeyAvailable, setPasskeyAvailable] = useState(false);
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const [ssoRedirecting, setSsoRedirecting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!isPasskeySupported()) return;
      const ok = await hasPlatformAuthenticator();
      if (active) setPasskeyAvailable(ok);
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      toast.error('Kérlek add meg a felhasználónevet és a jelszót!');
      return;
    }

    setLoginError(null);
    try {
      await login(username.trim(), password);
      toast.success('Sikeres bejelentkezés!');
      // Don't manually redirect - let the login page's useEffect handle it
      // This prevents a flash of the login page before redirect
    } catch (error) {
      const status = (error as { status?: number })?.status;
      setLoginError(
        status === 401
          ? 'Hibás felhasználónév vagy jelszó.'
          : 'A bejelentkezés most nem sikerült. Ellenőrizd az internetkapcsolatot, majd próbáld újra.'
      );
      console.error('Login error:', error);
    }
  };

  const handlePasskeyLogin = async () => {
    if (passkeyLoading || isLoading) return;
    setPasskeyLoading(true);
    try {
      await loginWithPasskey(username || undefined);
      toast.success('Sikeres bejelentkezés!');
      const params = new URLSearchParams(window.location.search);
      const editId = params.get('editIgazolas');
      router.replace(editId ? `/dashboard?editIgazolas=${editId}` : '/dashboard');
    } catch (error) {
      toast.error(describePasskeyError(error));
    } finally {
      setPasskeyLoading(false);
    }
  };

  const handleSSOLogin = () => {
    setSsoRedirecting(true);
    window.location.assign(`${config.api.baseUrl}/auth/sso/start`);
  };

  const handleForgotPassword = () => {
    setShowForgotPassword(true);
    onModeChange?.(true);
  };

  const handleFirstPassword = () => {
    setShowFirstPassword(true);
    onModeChange?.(true);
  };

  const handleBackToLogin = () => {
    setShowForgotPassword(false);
    setShowFirstPassword(false);
    setUsername('');
    setPassword('');
    onModeChange?.(false);
  };

  if (showForgotPassword) {
    return (
      <ForgotPasswordForm
        className={className}
        onBack={handleBackToLogin}
      />
    );
  }

  if (showFirstPassword) {
    return (
      <FirstPasswordForm
        className={className}
        onBack={handleBackToLogin}
      />
    );
  }

  return (
    <form
      className={cn("flex flex-col gap-5 sm:gap-6", className)}
      onSubmit={handleSubmit}
      {...props}
    >
      <FieldGroup className="gap-4 sm:gap-5">
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Bejelentkezés</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Jelentkezz be SZLG+-szal, vagy használd a jelszavadat
          </p>
        </div>

        <Field>
          <Button
            type="button"
            variant="default"
            size="lg"
            disabled={isLoading || ssoRedirecting}
            onClick={handleSSOLogin}
            className="w-full cursor-pointer"
          >
            <Landmark className="mr-2 h-4 w-4" />
            {ssoRedirecting ? 'Átirányítás…' : 'Bejelentkezés SZLG+-szal'}
          </Button>
        </Field>

        <FieldSeparator className="*:data-[slot=field-separator-content]:bg-background">
          vagy jelszóval
        </FieldSeparator>

        <Field>
          <Label htmlFor="username">Felhasználónév vagy e-mail-cím</Label>
          <Input
            id="username"
            type="text"
            placeholder="felhasználónév vagy e-mail"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isLoading}
            required
            autoComplete="username"
          />
        </Field>

        <Field>
          <Label htmlFor="password">Jelszó</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            required
            autoComplete="current-password"
          />
        </Field>

        {loginError && (
          <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive dark:text-red-300">
            {loginError}
          </p>
        )}

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full cursor-pointer"
          size="lg"
        >
          {isLoading ? (
            <>Bejelentkezés...</>
          ) : (
            <>
              <LogIn className="mr-2 h-4 w-4" />
              Bejelentkezés
            </>
          )}
        </Button>

        {passkeyAvailable && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={passkeyLoading || isLoading}
            onClick={handlePasskeyLogin}
            className="w-full text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <Fingerprint className="h-4 w-4" />
            {passkeyLoading ? 'Hitelesítés…' : 'Bejelentkezés jelkulccsal'}
          </Button>
        )}

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <Button
            type="button"
            variant="link"
            onClick={handleFirstPassword}
            className="h-auto px-0 py-0 text-sm font-normal text-muted-foreground transition-colors duration-200 hover:text-primary cursor-pointer"
          >
            Még nincs jelszavam
          </Button>
          <Button
            type="button"
            variant="link"
            onClick={handleForgotPassword}
            className="h-auto px-0 py-0 text-sm font-normal text-muted-foreground transition-colors duration-200 hover:text-primary cursor-pointer"
          >
            Elfelejtett jelszó?
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
