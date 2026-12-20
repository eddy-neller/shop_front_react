// Profil public d'un compte, tenu par service_community (`/community/members`).
// Un champ vaut `null` tant que le membre ne l'a pas rempli, ou tant que son
// pseudo n'est pas arrivé d'identity par le bus.
export interface CommunityMember {
  userAccountId: string;
  username: string | null;
  city: string | null;
  hobbies: string | null;
  job: string | null;
  quote: string | null;
  signature: string | null;
  website: string | null;
  userbarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
