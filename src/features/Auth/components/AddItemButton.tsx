import React from "react";
import { Link } from "react-router";
import { SquarePlus } from "lucide-react";
import { useIsAuthenticated } from "@/features/Auth/hooks/useAuthSession";
import { Can } from "@/contexts/AbilityContext";
import { Action, SubjectType } from "@/lib/utils/ability";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

interface AddItemButtonProps {
  permission: SubjectType;
  to: string;
  buttonText: string;
  message: string;
}

const AddItemButton: React.FC<AddItemButtonProps> = ({
  permission,
  to,
  buttonText,
  message,
}) => {
  const isAuthenticated = useIsAuthenticated();
  const { t } = useTranslation("auth");

  return (
    <div className="mt-5 text-center">
      {isAuthenticated ? (
        <Can I={Action.CREATE} a={permission}>
          <Button asChild>
            <Link to={to}>
              <SquarePlus />
              {buttonText}
            </Link>
          </Button>
        </Can>
      ) : (
        <p>
          {t("addItemButton.mustBeLoggedIn")}{" "}
          <Link
            to="/login"
            className="font-medium text-blue-600 underline-offset-4 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
          >
            {t("addItemButton.login")}
          </Link>{" "}
          {t("addItemButton.message", { message })}
        </p>
      )}
    </div>
  );
};

export default AddItemButton;
