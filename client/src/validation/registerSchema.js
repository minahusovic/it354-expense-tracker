import * as yup from "yup";

export const registerSchema = yup.object({
  email: yup.string().email("Email nije validan").required("Email je obavezan"),
  password: yup
    .string()
    .min(4, "Lozinka mora imati bar 4 karaktera")
    .required("Lozinka je obavezna"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Lozinke se ne poklapaju")
    .required("Potvrda lozinke je obavezna"),
});
