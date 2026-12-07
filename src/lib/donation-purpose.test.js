import { describe, expect, test } from "bun:test";
import { donateContent, donationPurposes } from "./event-content";
import { donationInput, donationFieldErrors } from "./donation-input";
import { donationInterestInput } from "./donation-interest";
import { recordCollectionInput } from "./admin-donations";

describe("approved donation purposes", () => {
  test("separate money donor name is English-only, optional, and keeps filler name", () => {
    const base = { name: "Form Filler", moneyDonorName: "Ramesh Patel", email: "test@example.com", phone: "9999900000", amount: "1234", category: donationPurposes[0], address: "Kadi, Gujarat" };
    expect(donationInput.parse(base).moneyDonorName).toBe("Ramesh Patel");
    expect(donationInput.parse({ ...base, moneyDonorName: "" }).moneyDonorName).toBe("");
    expect(donationInput.safeParse({ ...base, moneyDonorName: undefined }).success).toBe(true);
    expect(donationInput.parse({ ...base, moneyDonorName: "રમેશ પટેલ" }).moneyDonorName).toBe("રમેશ પટેલ");
    for (const m of ["रमेश पटेल", "Renée", "Ram1", "રમેશ૧"]) expect(donationInput.safeParse({ ...base, moneyDonorName: m }).success).toBe(false);
    expect(donationInput.parse(base).name).toBe("Form Filler");
    expect(donationInput.safeParse({ ...base, moneyDonorName: "x".repeat(81) }).success).toBe(false);
  });
  test("exact order with General Donation as new-form default", () => {
    expect([...donationPurposes]).toEqual(["General Donation", "Boys Hostel", "Girls Hostel", "AI & Robotics Lab", "Industry 4.0 Manufacturing Lab", "Digital Smart Classrooms", "Innovation & Incubation Centre", "Student Scholarship Fund", "Green Campus Initiative", "School Bus / Transport Support", "Other Educational Development"]);
    expect(donationPurposes[0]).toBe("General Donation");
  });
  test("online donation address needs at least 10 letters, excluding spaces and punctuation", () => {
    const base = { name: "Test Donor", email: "test@example.com", phone: "9999900000", amount: "1234", category: donationPurposes[0] };
    const addressIssue = address => donationInput.safeParse({ ...base, address }).error?.issues.some(i => i.path[0] === "address");
    const addressMessage = address => donationInput.safeParse({ ...base, address }).error?.issues.find(i => i.path[0] === "address")?.message;
    // "Kadi" has only 4 letters.
    expect(donationInput.safeParse({ ...base, address: "Kadi" }).success).toBe(false);
    expect(addressMessage("Kadi")).toBe(donateContent.addressTooShort);
    // Owner-approved wording, pinned by code point so no letter or matra can drift.
    expect(donateContent.addressTooShort).toBe(String.fromCodePoint(0xa95,0xac3,0xaaa,0xabe,0x20,0xa95,0xab0,0xac0,0xaa8,0xac7,0x20,0xab8,0xa82,0xaaa,0xac2,0xab0,0xacd,0xaa3,0x20,0xab8,0xab0,0xaa8,0xabe,0xaae,0xac1,0xa82,0x20,0xab2,0xa96,0xacb,0x2e,0x20,0xab8,0xab0,0xaa8,0xabe,0xaae,0xabe,0xaae,0xabe,0xa82,0x20,0xa93,0xa9b,0xabe,0xaae,0xabe,0xa82,0x20,0xa93,0xa9b,0xabe,0x20,0x31,0x30,0x20,0xa85,0xa95,0xacd,0xab7,0xab0,0xacb,0x20,0xab9,0xacb,0xab5,0xabe,0x20,0xa9c,0xab0,0xac2,0xab0,0xac0,0x20,0xa9b,0xac7,0x2e));
    // "Kadi, Gujarat" has 11 letters once the comma and space are excluded.
    expect(donationInput.parse({ ...base, address: "Kadi, Gujarat" }).address).toBe("Kadi, Gujarat");
    // Spaces, digits and punctuation never count toward the 10-letter minimum.
    expect(donationInput.safeParse({ ...base, address: "12 34, 56-78" }).success).toBe(false);
    expect(donationInput.safeParse({ ...base, address: "............" }).success).toBe(false);
    expect(addressIssue(undefined)).toBe(true);
    // At most 300 characters in total.
    expect(donationInput.parse({ ...base, address: "x".repeat(300) }).address.length).toBe(300);
    expect(donationInput.safeParse({ ...base, address: "x".repeat(301) }).success).toBe(false);
    // A multi-line address still counts letters only.
    expect(donationInput.parse({ ...base, address: "12 Station Road,\nJotana" }).address).toBe("12 Station Road,\nJotana");
  });
  test("both new-submission schemas preserve every approved purpose", () => {
    const base = { name: "Test Donor", email: "test@example.com", phone: "9999900000", amount: "1234", method: "cash", address: "12 Station Road, Jotana, Gujarat" };
    for (const category of donationPurposes) {
      expect(donationInput.parse({ ...base, category }).category).toBe(category);
      expect(donationInterestInput.parse({ ...base, category }).category).toBe(category);
    }
    for (const category of [undefined, "", "General", "Unapproved Purpose"]) {
      expect(donationInput.safeParse({ ...base, category }).success).toBe(false);
      expect(donationInterestInput.safeParse({ ...base, category }).success).toBe(false);
    }
  });
  test("collections accept only the originating interest, never an independent purpose", () => {
    const result = recordCollectionInput.parse({ interestId: "00000000-0000-4000-8000-000000000001", amount: 10, collectedOn: "2026-01-01", mode: "cash", category: "Girls Hostel" });
    expect(result.interestId).toBe("00000000-0000-4000-8000-000000000001");
    expect(Object.hasOwn(result, "category")).toBe(false);
  });
  test("donation name accepts English and Gujarati; rejects Hindi, other scripts, digits/symbols", () => {
    const base = { email: "test@example.com", phone: "9999900000", amount: "1234", category: donationPurposes[0], address: "Kadi, Gujarat" };
    for (const name of ["Ramesh K. Patel", "D'Souza-Shah", "O’Brien", "Al"]) expect(donationInput.parse({ ...base, name }).name).toBe(name);
    for (const name of ["ધવલ પટેલ", "પટેલ રમેશભાઈ", "શ્રીમતી કૃષ્ણા", "દિવ્યાંગ", "D. પટેલ"]) expect(donationInput.parse({ ...base, name }).name).toBe(name);
    expect(donationInput.parse({ ...base, name: "  ધવલ પટેલ  " }).name).toBe("ધવલ પટેલ");
    expect(donationInput.parse({ ...base, name: "ધ".repeat(20) }).name.length).toBe(20);
    expect(donationInput.safeParse({ ...base, name: "ધ".repeat(60) }).success).toBe(false); // PayU spelling would exceed 60
    expect(donationInput.safeParse({ ...base, name: "ધ".repeat(61) }).success).toBe(false);
    expect(donationInput.safeParse({ ...base, moneyDonorName: "ર".repeat(81) }).success).toBe(false);
    for (const name of ["ધવલ૧", "ધ", "ા", "ધવલ@", "रमेश पटेल", "José", "Иван", "", "R", "Ramesh1", "1234", "...", "Ram|esh", "@#$", "x".repeat(61)]) expect(donationInput.safeParse({ ...base, name }).success).toBe(false);
  });
  test("field-specific errors name only the invalid fields", () => {
    const f = donateContent.fieldErrors;
    const ok = { amount: "100", category: donationPurposes[0], name: "Patel", moneyDonorName: "", email: "a@b.co", phone: "9876543210", address: "Kadi, Gujarat" };
    expect(donationFieldErrors(ok)).toEqual({});
    expect(donationFieldErrors({ ...ok, amount: "" }).amount).toBe(f.amountRequired);
    expect(donationFieldErrors({ ...ok, amount: "10.5" }).amount).toBe(f.amountDigits);
    expect(donationFieldErrors({ ...ok, amount: "0" }).amount).toBe(f.amountRange);
    expect(donationFieldErrors({ ...ok, amount: "10000001" }).amount).toBe(f.amountRange);
    expect(donationFieldErrors({ ...ok, amount: "10000000" })).toEqual({});
    expect(donationFieldErrors({ ...ok, category: "" }).category).toBe(f.categoryRequired);
    expect(donationFieldErrors({ ...ok, moneyDonorName: "123" }).moneyDonorName).toBe(f.moneyDonorInvalid);
    expect(donationFieldErrors({ ...ok, moneyDonorName: "પટેલ" })).toEqual({});
    expect(donationFieldErrors({ ...ok, name: "ધવલ પટેલ" })).toEqual({});
    expect(donationFieldErrors({ ...ok, name: "ધવલ#" }).name).toBe(f.nameInvalid);
    expect(donationFieldErrors({ ...ok, email: "bad" }).email).toBe(f.emailInvalid);
    expect(donationFieldErrors({ ...ok, phone: "5876543210" }).phone).toBe(f.phoneInvalid);
    expect(Object.keys(donationFieldErrors({ ...ok, phone: "", address: "Kadi" }))).toEqual(["phone", "address"]);
  });
});

describe("online email optional, mobile required", () => {
  const valid = { amount: "500", category: donationPurposes[0], name: "Ramesh Patel", moneyDonorName: "", email: "", phone: "9876543210", address: "Kadi, Gujarat India" };
  test("blank email is accepted and stays an empty string", () => {
    expect(donationFieldErrors(valid).email).toBeUndefined();
    expect(donationInput.parse(valid).email).toBe("");
  });
  test("missing mobile is rejected", () => {
    expect(donationFieldErrors({ ...valid, phone: "" }).phone).toBeTruthy();
    expect(donationInput.safeParse({ ...valid, phone: "" }).success).toBe(false);
  });
  test("malformed non-empty email is rejected", () => {
    expect(donationFieldErrors({ ...valid, email: "abc@" }).email).toBeTruthy();
    expect(donationInput.safeParse({ ...valid, email: "abc@" }).success).toBe(false);
  });
});
