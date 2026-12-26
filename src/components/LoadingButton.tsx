import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

// Les props du Button de shadcn, ref comprise : React 19 la passe en prop.
type ButtonProps = ComponentProps<typeof Button>;

interface LoadingButtonProps extends ButtonProps {
  isBusy?: boolean;
  label: ReactNode;
  busyLabel?: ReactNode;
  icon?: ReactNode;
}

const LoadingButton = ({
  isBusy = false,
  label,
  busyLabel,
  icon,
  disabled,
  className,
  children,
  ...rest
}: LoadingButtonProps) => {
  return (
    <Button
      {...rest}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={className}
    >
      {isBusy ? (
        <>
          {/* Décoratif : `aria-busy` et le libellé disent déjà l'attente. */}
          <Spinner role="presentation" aria-hidden="true" className="mr-2" />
          {busyLabel ?? label}
        </>
      ) : (
        <>
          {icon ? (
            <span className="mr-2 inline-flex items-center">{icon}</span>
          ) : null}
          {label}
        </>
      )}
      {children}
    </Button>
  );
};

export default LoadingButton;
