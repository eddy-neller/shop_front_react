import { Navigate, Route } from "react-router";
import RequireAuthOutlet from "@/features/Auth/components/RequireAuthOutlet";
import Spinner from "@/components/Spinner";
import MainLayout from "@/layouts/MainLayout";
import HomePage from "@/pages/HomePage";
import AboutPage from "@/pages/AboutPage";
import ContactPage from "@/pages/ContactPage";
import NotFoundPage from "@/pages/NotFoundPage";
import RouteErrorPage from "@/pages/RouteErrorPage";
import GuestOnlyOutlet from "@/features/Auth/components/GuestOnlyOutlet";
import LoginPage from "@/features/Auth/pages/LoginPage";
import RegisterPage from "@/features/Auth/pages/RegisterPage";
import RegisterSuccessPage from "@/features/Auth/pages/RegisterSuccessPage";
import RegisterValidationPage from "@/features/Auth/pages/RegisterValidationPage";
import RegisterValidationSuccessPage from "@/features/Auth/pages/RegisterValidationSuccessPage";
import ForgotPasswordPage from "@/features/Auth/pages/ForgotPasswordPage";
import ForgotPasswordSuccessPage from "@/features/Auth/pages/ForgotPasswordSuccessPage";
import ResetPasswordPage from "@/features/Auth/pages/ResetPasswordPage";
import UserHomePage from "@/features/User/pages/UserHomePage";
import UserProfilePage from "@/features/User/pages/UserProfilePage";
import UserEditPasswordPage from "@/features/User/pages/UserEditPasswordPage";
import UserAvatarPage from "@/features/User/pages/UserAvatarPage";
import UserUserbarPage from "@/features/User/pages/UserUserbarPage";
import UserPublicProfilePage from "@/features/User/pages/UserPublicProfilePage";
import CatalogLayout from "@/features/Shop/layouts/CatalogLayout";
import CatalogHomePage from "@/features/Shop/pages/Catalog/CatalogHomePage";
import ProductDetailPage from "@/features/Shop/pages/Catalog/ProductDetailPage";
import UserAddressesPage from "@/features/Shop/pages/Address/UserAddressesPage";
import CartPage from "@/features/Shop/pages/Cart/CartPage";
import GuestbookHomePage from "@/features/Guestbook/pages/GuestbookHomePage";
import GuestbookAddPage from "@/features/Guestbook/pages/GuestbookAddPage";
import PortfolioHomePage from "@/features/Portfolio/pages/PortfolioHomePage";
import SiteDetailPage from "@/features/Portfolio/pages/SiteDetailPage";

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
      <Route path="about" element={<AboutPage />} />
      <Route path="contact" element={<ContactPage />} />
      <Route path="public-profile/:id" element={<UserPublicProfilePage />} />
      <Route path="products" element={<CatalogLayout />}>
        <Route index element={<CatalogHomePage />} />
        <Route path=":id" element={<ProductDetailPage />} />
      </Route>
      <Route path="guestbook">
        <Route index element={<GuestbookHomePage />} />
        <Route path="add" element={<GuestbookAddPage />} />
      </Route>
      <Route path="portfolio">
        <Route index element={<PortfolioHomePage />} />
        <Route path=":id" element={<SiteDetailPage />} />
      </Route>

      <Route
        path="gallery"
        lazy={async () => ({
          Component: (await import("@/features/Gallery/pages/GalleryPage"))
            .default,
        })}
      />

      <Route
        path="jukebox"
        lazy={async () => ({
          Component: (await import("@/features/Jukebox/pages/JukeboxPage"))
            .default,
        })}
      />

      <Route
        path="survey"
        lazy={async () => ({
          Component: (await import("@/features/Survey/pages/SurveyPage"))
            .default,
        })}
      />

      <Route path="news">
        <Route
          index
          lazy={async () => ({
            Component: (await import("@/features/News/pages/NewsHomePage"))
              .default,
          })}
        />
        <Route
          path=":id"
          lazy={async () => ({
            Component: (await import("@/features/News/pages/ArticleDetailPage"))
              .default,
          })}
        />
        <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
          <Route
            path=":id/add"
            lazy={async () => ({
              Component: (
                await import("@/features/News/pages/CommentAddEditPage")
              ).default,
            })}
          />
          <Route
            path=":id/edit/:commentId"
            lazy={async () => ({
              Component: (
                await import("@/features/News/pages/CommentAddEditPage")
              ).default,
            })}
          />
        </Route>
      </Route>

      <Route path="forum">
        <Route
          index
          lazy={async () => ({
            Component: (await import("@/features/Forum/pages/ForumHomePage"))
              .default,
          })}
        />
        <Route
          path="category/:id"
          lazy={async () => ({
            Component: (
              await import("@/features/Forum/pages/ForumCategoryPage")
            ).default,
          })}
        />
        <Route
          path="topic/:id"
          lazy={async () => ({
            Component: (await import("@/features/Forum/pages/ForumTopicPage"))
              .default,
          })}
        />
        <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
          <Route
            path="category/:id/add"
            lazy={async () => ({
              Component: (
                await import("@/features/Forum/pages/TopicAddEditPage")
              ).default,
            })}
          />
          <Route
            path="category/:id/edit/:topicId"
            lazy={async () => ({
              Component: (
                await import("@/features/Forum/pages/TopicAddEditPage")
              ).default,
            })}
          />
          <Route
            path="topic/:id/add"
            lazy={async () => ({
              Component: (
                await import("@/features/Forum/pages/PostAddEditPage")
              ).default,
            })}
          />
          <Route
            path="topic/:id/edit/:postId"
            lazy={async () => ({
              Component: (
                await import("@/features/Forum/pages/PostAddEditPage")
              ).default,
            })}
          />
        </Route>
      </Route>

      <Route path="partner">
        <Route
          index
          lazy={async () => ({
            Component: (
              await import("@/features/Partner/pages/PartnerHomePage")
            ).default,
          })}
        />
        <Route
          path=":id"
          lazy={async () => ({
            Component: (
              await import("@/features/Partner/pages/PartnerDetailPage")
            ).default,
          })}
        />
        <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
          <Route
            path="add"
            lazy={async () => ({
              Component: (
                await import("@/features/Partner/pages/PartnerAddPage")
              ).default,
            })}
          />
        </Route>
      </Route>

      <Route element={<GuestOnlyOutlet fallbackPath="/user" />}>
        <Route path="register">
          <Route index element={<RegisterPage />} />
          <Route path="success" element={<RegisterSuccessPage />} />
          <Route path="validation" element={<RegisterValidationPage />} />
          <Route
            path="validation/success"
            element={<RegisterValidationSuccessPage />}
          />
        </Route>
        <Route path="login" element={<LoginPage />} />
        <Route path="forgot-password">
          <Route index element={<ForgotPasswordPage />} />
          <Route path="success" element={<ForgotPasswordSuccessPage />} />
          <Route path="reset" element={<ResetPasswordPage />} />
        </Route>
      </Route>

      <Route element={<RequireAuthOutlet fallbackPath="/login" />}>
        <Route path="cart" element={<CartPage />} />
        <Route path="user">
          <Route index element={<UserHomePage />} />
          <Route path="profile" element={<UserProfilePage />} />
          {/* Ancienne page de modification : la fiche porte désormais son mode édition. */}
          <Route
            path="edit-profile"
            element={<Navigate to="/user/profile?edit" replace />}
          />
          <Route path="password" element={<UserEditPasswordPage />} />
          <Route path="avatar" element={<UserAvatarPage />} />
          <Route path="userbar" element={<UserUserbarPage />} />
          <Route path="addresses" element={<UserAddressesPage />} />
          <Route path="mailbox">
            <Route
              index
              lazy={async () => ({
                Component: (await import("@/features/Mailbox/pages/InboxPage"))
                  .default,
              })}
            />
            <Route
              path="add"
              lazy={async () => ({
                Component: (
                  await import("@/features/Mailbox/pages/MessageAddPage")
                ).default,
              })}
            />
            <Route
              path="answer/:id"
              lazy={async () => ({
                Component: (
                  await import("@/features/Mailbox/pages/MessageAddPage")
                ).default,
              })}
            />
            <Route
              path=":id"
              lazy={async () => ({
                Component: (
                  await import("@/features/Mailbox/pages/MessageDetailPage")
                ).default,
              })}
            />
          </Route>
          <Route path="contact">
            <Route
              index
              lazy={async () => ({
                Component: (
                  await import("@/features/Contact/pages/ContactHomePage")
                ).default,
              })}
            />
            <Route
              path="add"
              lazy={async () => ({
                Component: (
                  await import("@/features/Contact/pages/ContactAddPage")
                ).default,
              })}
            />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Route>
);

export default AppRoutes;
