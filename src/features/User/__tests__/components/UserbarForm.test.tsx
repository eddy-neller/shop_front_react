import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockRouterHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { navigate } from "@/lib/utils/tests/mocks/mockRouterHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import {
  makeAxiosError,
  makeValidationError422,
} from "@/lib/utils/tests/axiosHelper";
import rawMember from "@/features/User/__tests__/fixtures/member-userbar.json";
import type { CommunityMember } from "@/features/User/types/member";

vi.mock("@/features/User/lib/api/member", () => ({
  getMyMember: vi.fn(),
  updateMyMemberProfile: vi.fn(),
  updateMyMemberUserbar: vi.fn(),
}));
vi.mock("@/features/User/utils/image", () => ({
  readImageSize: vi.fn(),
}));

import { updateMyMemberUserbar } from "@/features/User/lib/api/member";
import { readImageSize } from "@/features/User/utils/image";
import UserbarForm from "@/features/User/components/UserbarForm";

const member = rawMember as CommunityMember;

const makeFile = (type = "image/png", size = 1024, name = "userbar.png") =>
  new File([new Uint8Array(size)], name, { type });

describe("UserbarForm", () => {
  beforeEach(() => {
    vi.mocked(readImageSize).mockResolvedValue({ width: 350, height: 19 });
  });

  const setup = () => {
    // applyAccept: false, pour tester le refus d'un type que `accept` filtre.
    const user = userEvent.setup({ applyAccept: false });
    renderComponentQuery(<UserbarForm />);
    return user;
  };

  const pick = (user: ReturnType<typeof userEvent.setup>, file: File) =>
    user.upload(screen.getByLabelText(/^userbar$/i), file);

  const submit = (user: ReturnType<typeof userEvent.setup>) =>
    user.click(screen.getByRole("button", { name: /^change$/i }));

  it("should render the file field with its hint", () => {
    setup();

    expect(screen.getByLabelText(/^userbar$/i)).toHaveAttribute(
      "accept",
      "image/png, image/gif, image/jpeg"
    );
    expect(screen.getByText(/exactly 350×19 px/i)).toBeInTheDocument();
  });

  describe("validation", () => {
    it("should require a file", async () => {
      const user = setup();

      await submit(user);

      expect(
        await screen.findByText(/please select an image file/i)
      ).toBeInTheDocument();
      expect(updateMyMemberUserbar).not.toHaveBeenCalled();
    });

    it("should refuse a format the API does not accept", async () => {
      const user = setup();

      await pick(user, makeFile("image/webp", 1024, "userbar.webp"));
      await submit(user);

      expect(
        await screen.findByText(/only png, gif and jpeg images/i)
      ).toBeInTheDocument();
    });

    it("should refuse a file over 200 KB", async () => {
      const user = setup();

      await pick(user, makeFile("image/png", 200 * 1024 + 1));
      await submit(user);

      expect(
        await screen.findByText(/file size must be at most 200 kb/i)
      ).toBeInTheDocument();
      expect(readImageSize).not.toHaveBeenCalled();
    });

    it("should refuse an image that is not 350×19 pixels", async () => {
      vi.mocked(readImageSize).mockResolvedValueOnce({
        width: 350,
        height: 20,
      });
      const user = setup();

      await pick(user, makeFile());
      await submit(user);

      expect(
        await screen.findByText(/must be exactly 350×19 pixels/i)
      ).toBeInTheDocument();
      expect(updateMyMemberUserbar).not.toHaveBeenCalled();
    });

    it("should refuse an image the browser cannot decode", async () => {
      vi.mocked(readImageSize).mockResolvedValueOnce(null);
      const user = setup();

      await pick(user, makeFile());
      await submit(user);

      expect(
        await screen.findByText(/only png, gif and jpeg images/i)
      ).toBeInTheDocument();
    });
  });

  describe("on success", () => {
    it("should upload the file, show a toast and go back to the profile", async () => {
      vi.mocked(updateMyMemberUserbar).mockResolvedValueOnce(member);
      const file = makeFile("image/gif", 2048, "userbar.gif");
      const user = setup();

      await pick(user, file);
      await submit(user);

      await waitFor(() => {
        expect(updateMyMemberUserbar).toHaveBeenCalledWith(file);
      });
      expect(toast.success).toHaveBeenCalledWith(
        "Userbar updated successfully!"
      );
      expect(navigate).toHaveBeenCalledWith("/user/profile");
    });
  });

  describe("on submit error", () => {
    it("should map 422 violations onto the field", async () => {
      vi.mocked(updateMyMemberUserbar).mockRejectedValueOnce(
        makeValidationError422([
          { propertyPath: "userbarFile", message: "Please upload a userbar." },
        ])
      );
      const user = setup();

      await pick(user, makeFile());
      await submit(user);

      expect(
        await screen.findByText("Please upload a userbar.")
      ).toBeInTheDocument();
      expect(navigate).not.toHaveBeenCalled();
    });

    it("should display a toast on a server error", async () => {
      vi.mocked(updateMyMemberUserbar).mockRejectedValueOnce(
        makeAxiosError(500, "Internal Server Error", {})
      );
      const user = setup();

      await pick(user, makeFile());
      await submit(user);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalled();
      });
      expect(navigate).not.toHaveBeenCalled();
    });
  });

  it("should disable the button while uploading", async () => {
    vi.mocked(updateMyMemberUserbar).mockImplementation(
      () => new Promise(() => {})
    );
    const user = setup();

    await pick(user, makeFile());
    await submit(user);

    expect(
      await screen.findByRole("button", { name: /changing/i })
    ).toBeDisabled();
  });
});
