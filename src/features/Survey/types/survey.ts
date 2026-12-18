export interface SurveyAnswer {
  id: string;
  title: string;
  nbVote: number;
  // Rang dans la question, à partir de 0.
  ordre: number;
}

export interface SurveyQuestionSummary {
  id: string;
  title: string;
  slug: string;
  nbAnswer: number;
  nbVote: number;
  createdAt: string;
  // Pour l'administrateur seulement.
  published?: boolean;
}

// Une question lue seule porte ses réponses, dans l'ordre d'affichage.
export interface SurveyQuestion extends SurveyQuestionSummary {
  answers: SurveyAnswer[];
  updatedAt: string;
}

export interface SurveyQuestionListParams {
  page: number;
  itemsPerPage: number;
  published: boolean;
  order: { createdAt: "asc" | "desc" };
}
