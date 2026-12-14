// Message du livre d'or, tel que le renvoie `GET /community/signatures`.
export interface Signature {
  id: string;
  auteur: string;
  message: string;
  createdAt: string;
}

export interface SignatureListParams {
  page: number;
  itemsPerPage: number;
  order: {
    createdAt: "asc" | "desc";
  };
}

// Corps de `POST /community/signatures` : signer ne demande aucun compte.
export interface SignatureCreatePayload {
  auteur: string;
  message: string;
}
