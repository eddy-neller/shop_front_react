import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { AlertCircle, MapPin, Plus } from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import AddressCard from "@/features/Shop/components/Address/AddressCard";
import AddressForm from "@/features/Shop/components/Address/AddressForm";
import {
  useAddresses,
  useDeleteAddress,
  useSetDefaultAddress,
} from "@/features/Shop/hooks/useAddresses";
import type { ShopAddress } from "@/features/Shop/types/address";
import { useConfirm } from "@/contexts/ConfirmContext";

// Formulaire fermé, en création, ou en édition d'une adresse de la liste.
type AddressFormState =
  { mode: "closed" } | { mode: "create" } | { mode: "edit"; addressId: string };

export default function UserAddressesPage() {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("addresses");
  const confirm = useConfirm();

  const { data: addresses, isPending, isError } = useAddresses();

  const deleteMutation = useDeleteAddress();
  const setDefaultMutation = useSetDefaultAddress();

  const [addressForm, setAddressForm] = useState<AddressFormState>({
    mode: "closed",
  });
  // L'adresse éditée est retrouvée dans la liste, jamais recopiée : elle ne
  // peut pas être périmée. Disparue de la liste, le formulaire se ferme.
  const editedAddress =
    addressForm.mode === "edit"
      ? (addresses?.find((address) => address.id === addressForm.addressId) ??
        null)
      : null;
  const formOpen = addressForm.mode === "create" || editedAddress !== null;

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "user",
        linkProps: { to: "/user" },
        title: t("breadcrumb.dashboard"),
      },
      {
        key: "addresses",
        title: t("breadcrumb.addresses"),
        active: true,
      },
    ]);
  }, [setBreadcrumbItems, t]);

  const openCreateForm = () => {
    setAddressForm({ mode: "create" });
  };

  const openEditForm = (address: ShopAddress) => {
    setAddressForm({ mode: "edit", addressId: address.id });
  };

  const closeForm = () => {
    setAddressForm({ mode: "closed" });
  };

  const handleDelete = async (address: ShopAddress) => {
    const confirmed = await confirm({
      title: t("card.confirmDelete"),
      confirmLabel: t("card.delete"),
      destructive: true,
    });
    if (!confirmed) return;

    deleteMutation.mutate(address.id, {
      onSuccess: () => {
        toast.success(t("form.toast.deleted"));
        setAddressForm((prev) =>
          prev.mode === "edit" && prev.addressId === address.id
            ? { mode: "closed" }
            : prev
        );
      },
      onError: () => {
        toast.error(t("form.toast.deleteError"));
      },
    });
  };

  const handleSetDefault = (address: ShopAddress) => {
    setDefaultMutation.mutate(address.id, {
      onSuccess: () => {
        toast.success(t("form.toast.defaultUpdated"));
      },
      onError: () => {
        toast.error(t("form.toast.defaultUpdateError"));
      },
    });
  };

  const isEmpty = !addresses || addresses.length === 0;
  const sortedAddresses = [...(addresses ?? [])].sort(
    (addressA, addressB) =>
      Number(addressB.isDefault) - Number(addressA.isDefault)
  );

  return (
    <>
      <Helmet>
        <title>{t("helmet.title")}</title>
        <meta name="description" content={t("helmet.description")} />
      </Helmet>

      <div className="min-h-screen bg-page py-8">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">
                {t("page.title")}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("page.description")}
              </p>
            </div>
            {!formOpen && (
              <Button type="button" onClick={openCreateForm}>
                <Plus className="h-4 w-4" />
                {t("page.add")}
              </Button>
            )}
          </div>

          {formOpen && (
            <div className="mb-6">
              <AddressForm
                key={editedAddress?.id ?? "new"}
                address={editedAddress}
                onCancel={closeForm}
                onSaved={closeForm}
              />
            </div>
          )}

          {isPending && <Spinner loading={isPending} fullscreen />}

          {isError && (
            <Card className="border-0 shadow-xs">
              <CardHeader>
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  <CardTitle>{t("page.errorTitle")}</CardTitle>
                </div>
                <CardDescription>{t("page.errorDescription")}</CardDescription>
              </CardHeader>
            </Card>
          )}

          {!isPending && !isError && isEmpty && (
            <Card className="border-0 py-0 shadow-xs">
              <CardContent className="flex flex-col items-center px-6 py-12 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                  <MapPin className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h2 className="text-lg font-semibold">
                  {t("page.emptyTitle")}
                </h2>
                <p className="mt-2 max-w-md text-sm text-muted-foreground">
                  {t("page.emptyDescription")}
                </p>
                {!formOpen && (
                  <Button
                    type="button"
                    className="mt-5"
                    onClick={openCreateForm}
                  >
                    <Plus className="h-4 w-4" />
                    {t("page.add")}
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {!isPending && !isError && !isEmpty && (
            <div className="space-y-4">
              {sortedAddresses.map((address) => (
                <AddressCard
                  key={address.id}
                  address={address}
                  onEdit={openEditForm}
                  onDelete={handleDelete}
                  onSetDefault={handleSetDefault}
                  isDeleting={deleteMutation.isPending}
                  isSettingDefault={
                    setDefaultMutation.isPending &&
                    setDefaultMutation.variables === address.id
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
