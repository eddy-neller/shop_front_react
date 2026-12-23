import { Navigate, Route } from "react-router";
import RequireAuthOutlet from "@/features/Auth/components/RequireAuthOutlet";
import Spinner from "@/components/Spinner";
import MainLayout from "@/layouts/MainLayout";
import HomePage from "@/pages/HomePage";
import RouteErrorPage from "@/pages/RouteErrorPage";
import GuestOnlyOutlet from "@/features/Auth/components/GuestOnlyOutlet";
import { page } from "@/lib/utils/lazyPage";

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
      {/* L'accueil reste dans le fichier principal : le charger à part
          ajouterait un aller-retour. Seules ses traductions sont à demander. */}
      <Route
        index
        lazy={page(
          () => Promise.resolve({ default: HomePage }),
          "home",
          "news"
        )}
      />
      <Route
        path="about"
        lazy={page(() => import("@/pages/AboutPage"), "about")}
      />
      <Route
        path="contact"
        lazy={page(() => import("@/pages/ContactPage"), "contact-us")}
      />
      <Route
        path="public-profile/:id"
        lazy={page(
          () => import("@/features/User/pages/UserPublicProfilePage"),
          "user",
          "contact",
          "mailbox"
        )}
      />
      <Route
        path="products"
        lazy={page(
          () => import("@/features/Shop/layouts/CatalogLayout"),
          "catalog"
        )}
      >
        <Route
          index
          lazy={page(
            () => import("@/features/Shop/pages/Catalog/CatalogHomePage"),
            "catalog",
            "cart"
          )}
        />
        <Route
          path=":id"
          lazy={page(
            () => import("@/features/Shop/pages/Catalog/ProductDetailPage"),
            "catalog",
            "cart",
            "shop-common"
          )}
        />
      </Route>
      <Route path="guestbook">
        <Route
          index
          lazy={page(
            () => import("@/features/Guestbook/pages/GuestbookHomePage"),
            "guestbook",
            "auth"
          )}
        />
        <Route
          path="add"
          lazy={page(
            () => import("@/features/Guestbook/pages/GuestbookAddPage"),
            "guestbook"
          )}
        />
      </Route>
      <Route path="portfolio">
        <Route
          index
          lazy={page(
            () => import("@/features/Portfolio/pages/PortfolioHomePage"),
            "portfolio"
          )}
        />
        <Route
          path=":id"
          lazy={page(
            () => import("@/features/Portfolio/pages/SiteDetailPage"),
            "portfolio"
          )}
        />
      </Route>

      <Route
        path="gallery"
        lazy={page(
          () => import("@/features/Gallery/pages/GalleryPage"),
          "gallery"
        )}
      />

      <Route
        path="jukebox"
        lazy={page(
          () => import("@/features/Jukebox/pages/JukeboxPage"),
          "jukebox"
        )}
      />

      <Route
        path="survey"
        lazy={page(
          () => import("@/features/Survey/pages/SurveyPage"),
          "survey"
        )}
      />

      <Route path="news">
        <Route
          index
          lazy={page(
            () => import("@/features/News/pages/NewsHomePage"),
            "news"
          )}
        />
        <Route
          path=":id"
          lazy={page(
            () => import("@/features/News/pages/ArticleDetailPage"),
            "news",
            "news-comment",
            "user",
            "auth"
          )}
        />
        <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
          <Route
            path=":id/add"
            lazy={page(
              () => import("@/features/News/pages/CommentAddEditPage"),
              "news-comment",
              "user"
            )}
          />
          <Route
            path=":id/edit/:commentId"
            lazy={page(
              () => import("@/features/News/pages/CommentAddEditPage"),
              "news-comment",
              "user"
            )}
          />
        </Route>
      </Route>

      <Route path="forum">
        <Route
          index
          lazy={page(
            () => import("@/features/Forum/pages/ForumHomePage"),
            "forum"
          )}
        />
        <Route
          path="category/:id"
          lazy={page(
            () => import("@/features/Forum/pages/ForumCategoryPage"),
            "forum",
            "forum-sujet",
            "auth"
          )}
        />
        <Route
          path="topic/:id"
          lazy={page(
            () => import("@/features/Forum/pages/ForumTopicPage"),
            "forum",
            "forum-sujet",
            "forum-message",
            "user",
            "auth"
          )}
        />
        <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
          <Route
            path="category/:id/add"
            lazy={page(
              () => import("@/features/Forum/pages/TopicAddEditPage"),
              "forum",
              "forum-sujet",
              "forum-message",
              "user"
            )}
          />
          <Route
            path="category/:id/edit/:topicId"
            lazy={page(
              () => import("@/features/Forum/pages/TopicAddEditPage"),
              "forum",
              "forum-sujet",
              "forum-message",
              "user"
            )}
          />
          <Route
            path="topic/:id/add"
            lazy={page(
              () => import("@/features/Forum/pages/PostAddEditPage"),
              "forum",
              "forum-sujet",
              "forum-message",
              "user"
            )}
          />
          <Route
            path="topic/:id/edit/:postId"
            lazy={page(
              () => import("@/features/Forum/pages/PostAddEditPage"),
              "forum",
              "forum-sujet",
              "forum-message",
              "user"
            )}
          />
        </Route>
      </Route>

      <Route path="partner">
        <Route
          index
          lazy={page(
            () => import("@/features/Partner/pages/PartnerHomePage"),
            "partner",
            "auth"
          )}
        />
        <Route
          path=":id"
          lazy={page(
            () => import("@/features/Partner/pages/PartnerDetailPage"),
            "partner"
          )}
        />
        <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
          <Route
            path="add"
            lazy={page(
              () => import("@/features/Partner/pages/PartnerAddPage"),
              "partner"
            )}
          />
        </Route>
      </Route>

      <Route element={<GuestOnlyOutlet fallbackPath="/user" />}>
        <Route path="register">
          <Route
            index
            lazy={page(
              () => import("@/features/Auth/pages/RegisterPage"),
              "auth-register"
            )}
          />
          <Route
            path="success"
            lazy={page(
              () => import("@/features/Auth/pages/RegisterSuccessPage"),
              "auth-register"
            )}
          />
          <Route
            path="validation"
            lazy={page(
              () => import("@/features/Auth/pages/RegisterValidationPage"),
              "auth-registerValidation"
            )}
          />
          <Route
            path="validation/success"
            lazy={page(
              () =>
                import("@/features/Auth/pages/RegisterValidationSuccessPage"),
              "auth-registerValidation"
            )}
          />
        </Route>
        <Route
          path="login"
          lazy={page(() => import("@/features/Auth/pages/LoginPage"), "auth")}
        />
        <Route path="forgot-password">
          <Route
            index
            lazy={page(
              () => import("@/features/Auth/pages/ForgotPasswordPage"),
              "auth-forgotPassword"
            )}
          />
          <Route
            path="success"
            lazy={page(
              () => import("@/features/Auth/pages/ForgotPasswordSuccessPage"),
              "auth-forgotPassword"
            )}
          />
          <Route
            path="reset"
            lazy={page(
              () => import("@/features/Auth/pages/ResetPasswordPage"),
              "auth-forgotPassword"
            )}
          />
        </Route>
      </Route>

      <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
        <Route
          path="cart"
          lazy={page(
            () => import("@/features/Shop/pages/Cart/CartPage"),
            "cart",
            "shop-common"
          )}
        />
        <Route path="user">
          <Route
            index
            lazy={page(
              () => import("@/features/User/pages/UserHomePage"),
              "user"
            )}
          />
          <Route
            path="profile"
            lazy={page(
              () => import("@/features/User/pages/UserProfilePage"),
              "user"
            )}
          />
          {/* Ancienne page de modification : la fiche porte désormais son mode édition. */}
          <Route
            path="edit-profile"
            element={<Navigate to="/user/profile?edit" replace />}
          />
          <Route
            path="password"
            lazy={page(
              () => import("@/features/User/pages/UserEditPasswordPage"),
              "user"
            )}
          />
          <Route
            path="avatar"
            lazy={page(
              () => import("@/features/User/pages/UserAvatarPage"),
              "user"
            )}
          />
          <Route
            path="userbar"
            lazy={page(
              () => import("@/features/User/pages/UserUserbarPage"),
              "user"
            )}
          />
          <Route
            path="addresses"
            lazy={page(
              () => import("@/features/Shop/pages/Address/UserAddressesPage"),
              "addresses"
            )}
          />
          <Route path="mailbox">
            <Route
              index
              lazy={page(
                () => import("@/features/Mailbox/pages/InboxPage"),
                "mailbox"
              )}
            />
            <Route
              path="add"
              lazy={page(
                () => import("@/features/Mailbox/pages/MessageAddPage"),
                "mailbox",
                "user"
              )}
            />
            <Route
              path="answer/:id"
              lazy={page(
                () => import("@/features/Mailbox/pages/MessageAddPage"),
                "mailbox",
                "user"
              )}
            />
            <Route
              path=":id"
              lazy={page(
                () => import("@/features/Mailbox/pages/MessageDetailPage"),
                "mailbox"
              )}
            />
          </Route>
          <Route path="contact">
            <Route
              index
              lazy={page(
                () => import("@/features/Contact/pages/ContactHomePage"),
                "contact",
                "user"
              )}
            />
            <Route
              path="add"
              lazy={page(
                () => import("@/features/Contact/pages/ContactAddPage"),
                "contact",
                "user"
              )}
            />
          </Route>
        </Route>
      </Route>

      <Route
        path="*"
        lazy={page(() => import("@/pages/NotFoundPage"), "notFound")}
      />
    </Route>
  </Route>
);

export default AppRoutes;
