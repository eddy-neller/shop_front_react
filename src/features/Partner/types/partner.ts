export interface PartnerSummary {
  id: string;
  title: string;
  slug: string;
  nbClic: number;
  imageUrl: string | null;
  createdAt: string;
  published?: boolean;
  userAccountId?: string;
}

export interface Partner extends PartnerSummary {
  url: string;
  description: string;
  updatedAt: string;
  translations?: {
    description: { en: string; fr?: string };
  };
}

export interface PartnerCreatePayload {
  title: string;
  url: string;
  description: { en: string; fr?: string };
  userAccountId: string;
}

export interface PartnerImagePayload {
  id: string;
  imageFile: File;
}

export interface PartnerListParams {
  page: number;
  itemsPerPage: number;
  order: { nbClic: "asc" | "desc" };
}
