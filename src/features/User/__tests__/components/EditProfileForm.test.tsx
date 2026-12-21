import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import {
  makeAxiosError,
  makeValidationError422,
} from "@/lib/utils/tests/axiosHelper";
import rawMember from "@/features/User/__tests__/fixtures/member.json";
import type { CommunityMember } from "@/features/User/types/member";

vi.mock("@/features/User/lib/api/member", () => ({
  getMyMember: vi.fn(),
  updateMyMemberProfile: vi.fn(),
}));

import { updateMyMemberProfile } from "@/features/User/lib/api/member";
import EditProfileForm from "@/features/User/components/EditProfileForm";
import {
  MemberAboutFields,
  MemberSignatureFields,
} from "@/features/User/components/MemberProfileFields";

const member = rawMember as CommunityMember;

describe("EditProfileForm", () => {
  const onDone = vi.fn();

  const setup = () => {
    const user = userEvent.setup();
    renderComponentQuery(
      <EditProfileForm member={member} onDone={onDone}>
        <MemberAboutFields />
        <MemberSignatureFields />
      </EditProfileForm>
    );
    return user;
  };

  const submit = (user: ReturnType<typeof userEvent.setup>) =>
    user.click(screen.getByRole("button", { name: /^save$/i }));

  it("should fill the fields with the current profile", () => {
    setup();

    expect(screen.getByLabelText(/^city$/i)).toHaveValue("Lyon");
    expect(screen.getByLabelText(/^quote$/i)).toHaveValue("Carpe diem");
    expect(screen.getByLabelText(/^signature$/i)).toHaveValue(
      "Anna, from Lyon"
    );
  });

  it("should leave the fields the member never filled empty", () => {
    setup();

    expect(screen.getByLabelText(/^hobbies$/i)).toHaveValue("");
    expect(screen.getByLabelText(/^job$/i)).toHaveValue("");
    expect(screen.getByLabelText(/^website$/i)).toHaveValue("");
  });

  describe("validation", () => {
    it("should refuse a field shorter than 2 characters", async () => {
      const user = setup();

      await user.clear(screen.getByLabelText(/^city$/i));
      await user.type(screen.getByLabelText(/^city$/i), "L");
      await submit(user);

      expect(
        await screen.findByText(/city must be at least 2 characters/i)
      ).toBeInTheDocument();
      expect(updateMyMemberProfile).not.toHaveBeenCalled();
    });

    it("should refuse a field longer than the API allows", async () => {
      const user = setup();

      await user.type(screen.getByLabelText(/^job$/i), "a".repeat(81));
      await submit(user);

      expect(
        await screen.findByText(/job must be at most 80 characters/i)
      ).toBeInTheDocument();
    });

    it("should refuse a website without http or https", async () => {
      const user = setup();

      await user.type(screen.getByLabelText(/^website$/i), "www.example.com");
      await submit(user);

      expect(
        await screen.findByText(/enter an http or https address/i)
      ).toBeInTheDocument();
      expect(updateMyMemberProfile).not.toHaveBeenCalled();
    });
  });

  describe("on success", () => {
    it("should send every field, an emptied one as an empty string", async () => {
      vi.mocked(updateMyMemberProfile).mockResolvedValueOnce(member);
      const user = setup();

      await user.clear(screen.getByLabelText(/^quote$/i));
      await user.type(screen.getByLabelText(/^job$/i), "  Developer  ");
      await user.type(
        screen.getByLabelText(/^website$/i),
        "https://www.en-develop.fr"
      );
      await submit(user);

      await waitFor(() => {
        expect(updateMyMemberProfile).toHaveBeenCalledWith({
          city: "Lyon",
          hobbies: "",
          job: "Developer",
          quote: "",
          signature: "Anna, from Lyon",
          website: "https://www.en-develop.fr",
        });
      });
    });

    it("should show a toast and end the edition", async () => {
      vi.mocked(updateMyMemberProfile).mockResolvedValueOnce(member);
      const user = setup();

      await submit(user);

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith(
          "Profile updated successfully!"
        );
      });
      expect(onDone).toHaveBeenCalledTimes(1);
    });
  });

  describe("on submit error", () => {
    it("should map 422 violations onto the fields", async () => {
      vi.mocked(updateMyMemberProfile).mockRejectedValueOnce(
        makeValidationError422([
          {
            propertyPath: "website",
            message: "This value is not a valid URL.",
          },
        ])
      );
      const user = setup();

      await submit(user);

      expect(
        await screen.findByText("This value is not a valid URL.")
      ).toBeInTheDocument();
      expect(onDone).not.toHaveBeenCalled();
    });

    it("should display a toast on a server error", async () => {
      vi.mocked(updateMyMemberProfile).mockRejectedValueOnce(
        makeAxiosError(500, "Internal Server Error", {})
      );
      const user = setup();

      await submit(user);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalled();
      });
      expect(onDone).not.toHaveBeenCalled();
    });
  });

  it("should disable the button while submitting", async () => {
    vi.mocked(updateMyMemberProfile).mockImplementation(
      () => new Promise(() => {})
    );
    const user = setup();

    await submit(user);

    expect(
      await screen.findByRole("button", { name: /saving/i })
    ).toBeDisabled();
  });

  it("should end the edition without saving on cancel", async () => {
    const user = setup();

    await user.type(screen.getByLabelText(/^job$/i), "Developer");
    await user.click(screen.getByRole("button", { name: /^cancel$/i }));

    expect(onDone).toHaveBeenCalledTimes(1);
    expect(updateMyMemberProfile).not.toHaveBeenCalled();
  });

  it("should show its intro and the website hint", () => {
    setup();

    expect(
      screen.getByText(/appears on your public profile/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/https:\/\/www\.en-develop\.fr/)
    ).toBeInTheDocument();
  });
});
