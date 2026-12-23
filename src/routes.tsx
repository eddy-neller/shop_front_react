import type { ComponentType } from "react";
import { Navigate, Route } from "react-router";
import RequireAuthOutlet from "@/features/Auth/components/RequireAuthOutlet";
import Spinner from "@/components/Spinner";
import MainLayout from "@/layouts/MainLayout";
import HomePage from "@/pages/HomePage";
import RouteErrorPage from "@/pages/RouteErrorPage";
import GuestOnlyOutlet from "@/features/Auth/components/GuestOnlyOutlet";

// Charge la page à sa première visite, dans son propre fichier JS. L'accueil
// reste dans le fichier principal : le charger à part ajouterait un aller-retour
// à la première visite. La page d'erreur aussi : elle sert quand un fichier manque.
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
});

const AppRoutes = (
  <Route
    path="/"
    element={<MainLayout />}
    hydrateFallbackElement={<Spinner loading />}
    // Si la mise en page elle-même plante : ni en-tête ni pied de page.
    errorElement={
      <div className="flex min-h-screen flex-col">
        <RouteErrorPage />
      </div>
    }
  >
    {/* Sous MainLayout : une page qui plante est remplacée seule, l'en-tête
        reste et la musique continue. */}
    <Route errorElement={<RouteErrorPage />}>
      <Route index element={<HomePage />} />
      <Route path="about" lazy={page(() => import("@/pages/AboutPage"))} />
      <Route path="contact" lazy={page(() => import("@/pages/ContactPage"))} />
      <Route
        path="public-profile/:id"
        lazy={page(() => import("@/features/User/pages/UserPublicProfilePage"))}
      />
      <Route
        path="products"
        lazy={page(() => import("@/features/Shop/layouts/CatalogLayout"))}
      >
        <Route
          index
          lazy={page(
            () => import("@/features/Shop/pages/Catalog/CatalogHomePage")
          )}
        />
        <Route
          path=":id"
          lazy={page(
            () => import("@/features/Shop/pages/Catalog/ProductDetailPage")
          )}
        />
      </Route>
      <Route path="guestbook">
        <Route
          index
          lazy={page(
            () => import("@/features/Guestbook/pages/GuestbookHomePage")
          )}
        />
        <Route
          path="add"
          lazy={page(
            () => import("@/features/Guestbook/pages/GuestbookAddPage")
          )}
        />
      </Route>
      <Route path="portfolio">
        <Route
          index
          lazy={page(
            () => import("@/features/Portfolio/pages/PortfolioHomePage")
          )}
        />
        <Route
          path=":id"
          lazy={page(() => import("@/features/Portfolio/pages/SiteDetailPage"))}
        />
      </Route>

      <Route
        path="gallery"
        lazy={page(() => import("@/features/Gallery/pages/GalleryPage"))}
      />

      <Route
        path="jukebox"
        lazy={page(() => import("@/features/Jukebox/pages/JukeboxPage"))}
      />

      <Route
        path="survey"
        lazy={page(() => import("@/features/Survey/pages/SurveyPage"))}
      />

      <Route path="news">
        <Route
          index
          lazy={page(() => import("@/features/News/pages/NewsHomePage"))}
        />
        <Route
          path=":id"
          lazy={page(() => import("@/features/News/pages/ArticleDetailPage"))}
        />
        <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
          <Route
            path=":id/add"
            lazy={page(
              () => import("@/features/News/pages/CommentAddEditPage")
            )}
          />
          <Route
            path=":id/edit/:commentId"
            lazy={page(
              () => import("@/features/News/pages/CommentAddEditPage")
            )}
          />
        </Route>
      </Route>

      <Route path="forum">
        <Route
          index
          lazy={page(() => import("@/features/Forum/pages/ForumHomePage"))}
        />
        <Route
          path="category/:id"
          lazy={page(() => import("@/features/Forum/pages/ForumCategoryPage"))}
        />
        <Route
          path="topic/:id"
          lazy={page(() => import("@/features/Forum/pages/ForumTopicPage"))}
        />
        <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
          <Route
            path="category/:id/add"
            lazy={page(() => import("@/features/Forum/pages/TopicAddEditPage"))}
          />
          <Route
            path="category/:id/edit/:topicId"
            lazy={page(() => import("@/features/Forum/pages/TopicAddEditPage"))}
          />
          <Route
            path="topic/:id/add"
            lazy={page(() => import("@/features/Forum/pages/PostAddEditPage"))}
          />
          <Route
            path="topic/:id/edit/:postId"
            lazy={page(() => import("@/features/Forum/pages/PostAddEditPage"))}
          />
        </Route>
      </Route>

      <Route path="partner">
        <Route
          index
          lazy={page(() => import("@/features/Partner/pages/PartnerHomePage"))}
        />
        <Route
          path=":id"
          lazy={page(
            () => import("@/features/Partner/pages/PartnerDetailPage")
          )}
        />
        <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
          <Route
            path="add"
            lazy={page(() => import("@/features/Partner/pages/PartnerAddPage"))}
          />
        </Route>
      </Route>

      <Route element={<GuestOnlyOutlet fallbackPath="/user" />}>
        <Route path="register">
          <Route
            index
            lazy={page(() => import("@/features/Auth/pages/RegisterPage"))}
          />
          <Route
            path="success"
            lazy={page(
              () => import("@/features/Auth/pages/RegisterSuccessPage")
            )}
          />
          <Route
            path="validation"
            lazy={page(
              () => import("@/features/Auth/pages/RegisterValidationPage")
            )}
          />
          <Route
            path="validation/success"
            lazy={page(
              () =>
                import("@/features/Auth/pages/RegisterValidationSuccessPage")
            )}
          />
        </Route>
        <Route
          path="login"
          lazy={page(() => import("@/features/Auth/pages/LoginPage"))}
        />
        <Route path="forgot-password">
          <Route
            index
            lazy={page(
              () => import("@/features/Auth/pages/ForgotPasswordPage")
            )}
          />
          <Route
            path="success"
            lazy={page(
              () => import("@/features/Auth/pages/ForgotPasswordSuccessPage")
            )}
          />
          <Route
            path="reset"
            lazy={page(() => import("@/features/Auth/pages/ResetPasswordPage"))}
          />
        </Route>
      </Route>

      <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
        <Route
          path="cart"
          lazy={page(() => import("@/features/Shop/pages/Cart/CartPage"))}
        />
        <Route path="user">
          <Route
            index
            lazy={page(() => import("@/features/User/pages/UserHomePage"))}
          />
          <Route
            path="profile"
            lazy={page(() => import("@/features/User/pages/UserProfilePage"))}
          />
          {/* Ancienne page de modification : la fiche porte désormais son mode édition. */}
          <Route
            path="edit-profile"
            element={<Navigate to="/user/profile?edit" replace />}
          />
          <Route
            path="password"
            lazy={page(
              () => import("@/features/User/pages/UserEditPasswordPage")
            )}
          />
          <Route
            path="avatar"
            lazy={page(() => import("@/features/User/pages/UserAvatarPage"))}
          />
          <Route
            path="userbar"
            lazy={page(() => import("@/features/User/pages/UserUserbarPage"))}
          />
          <Route
            path="addresses"
            lazy={page(
              () => import("@/features/Shop/pages/Address/UserAddressesPage")
            )}
          />
          <Route path="mailbox">
            <Route
              index
              lazy={page(() => import("@/features/Mailbox/pages/InboxPage"))}
            />
            <Route
              path="add"
              lazy={page(
                () => import("@/features/Mailbox/pages/MessageAddPage")
              )}
            />
            <Route
              path="answer/:id"
              lazy={page(
                () => import("@/features/Mailbox/pages/MessageAddPage")
              )}
            />
            <Route
              path=":id"
              lazy={page(
                () => import("@/features/Mailbox/pages/MessageDetailPage")
              )}
            />
          </Route>
          <Route path="contact">
            <Route
              index
              lazy={page(
                () => import("@/features/Contact/pages/ContactHomePage")
              )}
            />
            <Route
              path="add"
              lazy={page(
                () => import("@/features/Contact/pages/ContactAddPage")
              )}
            />
          </Route>
        </Route>
      </Route>

      <Route path="*" lazy={page(() => import("@/pages/NotFoundPage"))} />
    </Route>
  </Route>
);

export default AppRoutes;
