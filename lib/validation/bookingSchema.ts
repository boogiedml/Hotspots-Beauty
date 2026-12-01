import * as Yup from "yup";

const API_EMAIL_PATTERN =
  /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

export interface BookingFormValues {
  email: string;
}

export const initialBookingFormValues: BookingFormValues = { email: "" };

export const bookingFormSchema: Yup.ObjectSchema<BookingFormValues> = Yup.object({
  email: Yup.string()
    .trim()
    .required("Enter your email address so we can confirm your booking.")
    .max(254, "Enter a shorter email address.")
    .email("Enter a valid email address.")
    .matches(API_EMAIL_PATTERN, "Enter a valid email address."),
});
