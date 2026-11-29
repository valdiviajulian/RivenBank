"use client";

import {
  Form,
  Input,
  Label,
  Submit,
  Error,
} from "@/src/shared/components/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { SetPasswordInput, SetPasswordSchema } from "../schemas/authSchema";
import { redirect, useSearchParams } from "next/navigation";
import { SetPasswordAction } from "../actions/auth-actions";
import toast from "react-hot-toast";

export default function SetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  if (!token) {
    redirect("/auth/forgot-password");
  }

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(SetPasswordSchema),
    mode: "all",
  });

  const onSubmit = async (data: SetPasswordInput) => {
    const { error, success } = await SetPasswordAction(data, token);
    if (error) {
      toast.error(error);
    }

    if (success) {
      toast.success(success);
      redirect("/auth/login");
    }
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <Label htmlFor="newPassword">Nueva Contraseña: </Label>
      <Input
        type="password"
        autoComplete="new-password"
        id="newPassword"
        placeholder="Ingresa tu nuevo password"
        {...register("newPassword")}
      />

      {errors.newPassword && <Error>{errors.newPassword.message}</Error>}

      <Label htmlFor="passwordConfirmation">Confirma tu Contraseña: </Label>
      <Input
        type="password"
        autoComplete="new-password"
        id="passwordConfirmation"
        placeholder="Confirma tu nuevo password "
        {...register("passwordConfirmation")}
      />

      {errors.passwordConfirmation && (
        <Error>{errors.passwordConfirmation.message}</Error>
      )}

      <Submit
        className="mt-8"
        disabled={isSubmitting}
        value={isSubmitting ? "Guardando…" : "Guardar nueva contraseña"}
      />
    </Form>
  );
}
