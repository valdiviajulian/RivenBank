"use client";

import { Form, Input, Label, Submit, Error } from "@/components/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ForgotPasswordInput,
  ForgotPasswordSchema,
} from "../schemas/authSchema";
import { forgotPasswordAction } from "../actions/auth-actions";
import toast from "react-hot-toast";

export default function ForgotPasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(ForgotPasswordSchema),
    mode: "all",
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    const { error, success } = await forgotPasswordAction(data);

    if (error) {
      toast.error(error);
    }

    if (success) {
      toast.success(success);
    }
  };

  return (
    <Form className="w-full" onSubmit={handleSubmit(onSubmit)}>
      <Label htmlFor="email">Correo electrónico</Label>
      <Input
        id="email"
        placeholder="tu@correo.com"
        type="email"
        autoComplete="email"
        {...register("email")}
      />

      {errors.email && <Error>{errors.email.message}</Error>}

      <Submit
        disabled={isSubmitting}
        value={isSubmitting ? "Enviando…" : "Enviar instrucciones"}
        className="mt-8"
      />
    </Form>
  );
}
