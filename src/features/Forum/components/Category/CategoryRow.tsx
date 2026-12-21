import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import LastPost from "@/features/Forum/components/LastPost";
import type { ForumCategoryLastPost } from "@/features/Forum/types/forum";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

interface CategoryRowProps {
  readonly category: {
    id: string;
    name: string;
    description?: string | null;
    nbTopic: number;
    nbPost: number;
    lastPost?: ForumCategoryLastPost | null;
  };
}

// Un forum : son nom, ses compteurs et son dernier message.
export default function CategoryRow({ category }: CategoryRowProps) {
  const { t } = useTranslation("forum");
  const lastPost = category.lastPost;

  return (
    <li className="grid gap-2 border-b px-4 py-3 last:border-b-0 md:grid-cols-[1fr_7rem_7rem_12rem] md:items-center md:gap-3">
      <div className="min-w-0">
        <Link
          to={`/forum/category/${category.id}`}
          className="font-semibold text-primary hover:underline"
        >
          {coupeMot(supRepLettre(category.name), 15)}
        </Link>
        {category.description && (
          <p className="text-sm text-muted-foreground">
            {category.description}
          </p>
        )}
      </div>
      <p className="text-sm md:text-center">
        <span className="md:sr-only">
          {t("category.headers.discussions")} :{" "}
        </span>
        <span className="font-semibold">{category.nbTopic}</span>
      </p>
      <p className="text-sm md:text-center">
        <span className="md:sr-only">{t("category.headers.messages")} : </span>
        <span className="font-semibold">{category.nbPost}</span>
      </p>
      <div className="md:text-right">
        <LastPost
          lastPost={lastPost}
          to={lastPost ? `/forum/topic/${lastPost.topicId}?page=last` : ""}
          topicTitle={lastPost?.topicTitle}
        />
      </div>
    </li>
  );
}
