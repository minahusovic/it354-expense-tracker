import * as yup from "yup";

export const expenseSchema = yup.object({
  title: yup.string().required("Naziv je obavezan"),
  amount: yup
    .number()
    .typeError("Iznos mora biti broj")
    .positive("Iznos mora biti veći od 0")
    .required("Iznos je obavezan"),
  category: yup.string().required("Kategorija je obavezna"),
});
