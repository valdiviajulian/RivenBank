"use client";

import { Form, Label, Input, Submit } from "@/components/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { SignInInput, SignInSchema } from "../schemas/authSchema";
import { Error } from "@/components/forms";
import { SignInAction } from "../actions/auth-actions";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(SignInSchema),
    mode: "all",
  });

  const onSubmit = async (data: SignInInput) => {
    const { error, success } = await SignInAction(data);

    if (error) {
      toast.error(error);
    }

    if (success) {
      toast.success(success);
      router.replace("/dashboard");
      router.refresh();
    }
  };
  return (
    <Form className="w-full" onSubmit={handleSubmit(onSubmit)}>
      <Label isInvalid={Boolean(errors.email)} htmlFor="email">
        Correo electrónico
      </Label>
      <Input
        isInvalid={Boolean(errors.email)}
        placeholder="tu@correo.com"
        type="email"
        autoComplete="email"
        id="email"
        {...register("email")}
      />

      {errors.email && <Error>{errors.email.message}</Error>}

      <Label isInvalid={Boolean(errors.password)} htmlFor="password">
        Contraseña
      </Label>
      <Input
        isInvalid={Boolean(errors.password)}
        placeholder="Tu contraseña"
        type="password"
        autoComplete="current-password"
        id="password"
        {...register("password")}
      />

      {errors.password && <Error>{errors.password.message}</Error>}

      <Submit
        className="mt-8"
        disabled={isSubmitting}
        value={isSubmitting ? "Entrando…" : "Iniciar sesión"}
      />
    </Form>
  );
}
