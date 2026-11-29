"use client";
import { useState } from "react";
import { UploadDropzone } from "../../utils/uploadthing";
import Image from "next/image";
import toast from "react-hot-toast";
import { UploadAbortedError } from "uploadthing/client";
import { twMerge } from "tailwind-merge";
import { useFormContext } from "react-hook-form";
type ImageFormValues = { image: string };
import { Error } from "../forms";

const imageSizeError =
  "La imagen supera el limite de 16 MB. Elige una imagen mas ligera.";

export default function UploadImage() {
  const {
    formState: { errors },
    setValue,
    getValues,
  } = useFormContext<ImageFormValues>();

  const [uploadedImage, setUploadedImage] = useState("");

  const currentImage = getValues("image") ? getValues("image") : null;

  return (
    <>
      <UploadDropzone
        endpoint={"meetiUploader"}
        className="rounded-2xl border-[var(--line)] ut-button:bg-[var(--accent)] ut-button:text-[var(--accent-contrast)] ut-label:text-[var(--accent)] ut-allowed-content:text-[var(--muted)] ut-upload-icon:text-[var(--accent)]"
        onBeforeUploadBegin={(files) => {
          if (files.some((file) => file.size > 16 * 1024 * 1024)) {
            toast.error(imageSizeError);
            throw new UploadAbortedError();
          }

          return files;
        }}
        onClientUploadComplete={(res) => {
          setUploadedImage(res[0].ufsUrl);
          setValue("image", res[0].ufsUrl, { shouldValidate: true });
        }}
        onUploadError={(error) => {
          toast.error(
            error.message.includes("FileSizeMismatch")
              ? imageSizeError
              : error.message,
          );
        }}
        appearance={{
          button: "button w-full",
        }}
        content={{
          button: "Seleccionar imagen",
          label: "Elige un archivo o arrástralo aquí",
          allowedContent: "Máximo 1 imagen (16 MB)",
        }}
        config={{
          cn: twMerge,
          mode: "auto",
        }}
      />

      {errors.image && <Error>{errors.image.message}</Error>}

      {uploadedImage && (
        <>
          <p className="text-lg font-bold">Imagen Subida:</p>
          <Image
            src={uploadedImage}
            alt="Imagen Publicada"
            width={300}
            height={200}
          />
        </>
      )}

      {currentImage && !uploadedImage && (
        <>
          <p className="text-lg font-bold">Imagen Actual:</p>
          <Image
            src={currentImage}
            alt="Imagen Publicada"
            width={300}
            height={200}
          />
        </>
      )}
    </>
  );
}
