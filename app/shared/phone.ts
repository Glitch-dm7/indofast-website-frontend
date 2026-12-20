export const phoneErrorMessage = "Enter a phone number with 7 to 10 digits, without a country code.";

export function limitPhoneDigits(value: string): string {
  return value.replace(/[^0-9]/g, "").slice(0, 10);
}

// Shared by uncontrolled phone inputs; validation also runs in the API routes.
export const phoneInputProps = {
  maxLength: 10,
  inputMode: "numeric" as const,
  pattern: "[0-9]{7,10}",
  autoComplete: "tel-national",
  title: "Use 7 to 10 digits, without a country code.",
  onInput: (event: { currentTarget: { value: string } }) => {
    event.currentTarget.value = limitPhoneDigits(event.currentTarget.value);
  },
};
