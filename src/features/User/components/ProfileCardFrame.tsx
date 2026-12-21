import type { ReactNode } from "react";
import { User as UserIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProfileCardFrameProps {
  username: string;
  // Colonne de gauche : avatar, rôle.
  aside: ReactNode;
  // Colonne de droite : les sections de la fiche.
  children: ReactNode;
}

// Cadre commun de la fiche privée et du profil public.
export default function ProfileCardFrame({
  username,
  aside,
  children,
}: ProfileCardFrameProps) {
  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserIcon className="h-5 w-5" />
          <span>{username}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">{aside}</div>
          <div className="md:col-span-2 space-y-4">{children}</div>
        </div>
      </CardContent>
    </Card>
  );
}
