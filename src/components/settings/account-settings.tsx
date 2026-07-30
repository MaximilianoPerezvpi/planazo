import { LogOut } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { signOut } from "@/server/actions/auth";

export function AccountSettings({ email }: { email: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Cuenta</CardTitle>
        <CardDescription>Datos de acceso y sesión.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <Label htmlFor="account-email">Email</Label>
        <Input id="account-email" value={email} readOnly disabled />
        <p className="text-xs text-muted-foreground">
          Para cambiar tu email, gestionalo desde Supabase Auth.
        </p>
      </CardContent>
      <CardFooter>
        <form action={signOut}>
          <Button type="submit" variant="outline">
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
