"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Error, Form, Input, Label, Submit } from "@/components/forms";
import { SignUpInput, SignUpSchema } from "../schemas/authSchema";
import { SignUpAction } from "../actions/auth-actions";
import toast from "react-hot-toast";

export default function RegisterForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<SignUpInput>({
    resolver: zodResolver(SignUpSchema),
    mode: "all",
  });

  const onSubmit = async (data: SignUpInput) => {
    try {
      const { error, success } = await SignUpAction(data);

      if (error) {
        toast.error(error);
      }

      if (success) {
        toast.success(success);
        reset();
      }
    } catch {
      toast.error("No se pudo completar el registro. Intenta nuevamente.");
    }
  };

  return (
    <Form className="w-full" onSubmit={handleSubmit(onSubmit)}>
      <h2 className="text-base font-semibold mb-6">Tu información</h2>
      <Label htmlFor="name">Nombre completo</Label>
      <Input
        id="name"
        placeholder="Tu nombre completo"
        type="text"
        autoComplete="name"
        maxLength={100}
        required
        {...register("name")}
      />

      {errors.name && <Error>{errors.name.message}</Error>}

      <Label htmlFor="email">Correo electrónico</Label>
      <Input
        id="email"
        placeholder="tu@correo.com"
        type="email"
        autoComplete="email"
        maxLength={254}
        required
        {...register("email")}
      />

      {errors.email && <Error>{errors.email.message}</Error>}

      <Label htmlFor="phoneNumber">Número de celular</Label>
      <Input
        id="phoneNumber"
        placeholder="55 1234 5678"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        maxLength={30}
        required
        isInvalid={!!errors.phoneNumber}
        aria-describedby={errors.phoneNumber ? "phoneNumber-error" : undefined}
        {...register("phoneNumber")}
      />
      {errors.phoneNumber && (
        <div id="phoneNumber-error">
          <Error>{errors.phoneNumber.message}</Error>
        </div>
      )}

      <Label htmlFor="curp">CURP</Label>
      <Input
        id="curp"
        placeholder="Ingresa los 18 caracteres de tu CURP"
        type="text"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={18}
        required
        isInvalid={!!errors.curp}
        aria-describedby={errors.curp ? "curp-error" : undefined}
        {...register("curp")}
      />
      {errors.curp && (
        <div id="curp-error">
          <Error>{errors.curp.message}</Error>
        </div>
      )}

      <Label htmlFor="address">Dirección completa</Label>
      <Input
        id="address"
        placeholder="Calle, número, colonia, ciudad, estado y código postal"
        type="text"
        autoComplete="street-address"
        minLength={10}
        maxLength={500}
        required
        isInvalid={!!errors.address}
        aria-describedby={errors.address ? "address-error" : undefined}
        {...register("address")}
      />
      {errors.address && (
        <div id="address-error">
          <Error>{errors.address.message}</Error>
        </div>
      )}

      <h2 className="text-base font-semibold mt-8 mb-6">Protege tu cuenta</h2>
      <Label htmlFor="password">Contraseña</Label>
      <Input
        id="password"
        placeholder="Tu contraseña"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        required
        {...register("password")}
      />

      {errors.password && <Error>{errors.password.message}</Error>}

      <Label htmlFor="password_confirmation">Confirma tu contraseña</Label>
      <Input
        id="password_confirmation"
        placeholder="Confirma tu contraseña"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        required
        {...register("passwordConfirmation")}
      />

      {errors.passwordConfirmation && (
        <Error>{errors.passwordConfirmation.message}</Error>
      )}

      <Submit
        value={isSubmitting ? "Creando cuenta..." : "Crear mi cuenta"}
        disabled={isSubmitting}
        className="mt-8 disabled:cursor-wait disabled:opacity-60"
      />
    </Form>
  );
}
